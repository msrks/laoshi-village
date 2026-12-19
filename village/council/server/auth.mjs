// Trusted server-side identity service. No network, filesystem or vendor SDK access here.
import {
  createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync,
  randomBytes, randomInt, timingSafeEqual
} from 'node:crypto'

export const VERSION = '2026-12-draft-2'
export const SESSION_SECONDS = 12 * 60 * 60
const roles = new Set(['resident', 'verifier', 'moderator', 'reviewer', 'organizer'])
const minute = 60_000, hour = 60 * minute, day = 24 * hour
const otpLife = 5 * minute, maxAttempts = 5
const sha = text => createHash('sha256').update(text).digest('hex')
const sessionKey = token => typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token) ? sha(token) : null
const fail = (status, message) => Object.assign(new Error(message), {status})
const retry = () => fail(429, '操作太频繁，请稍后再试。')
const badCode = () => fail(401, '验证码无效或已过期。请检查后重试。')
const unavailable = () => fail(503, '短信暂时无法送达，请稍后重试。')
const invalidInput = s => typeof s !== 'string' || s.length > 512 || /[\p{Cc}\p{Cf}]/u.test(s)
function phoneOf(input) {
  const match = !invalidInput(input) && /^(?:\+?86)?(1[3-9]\d{9})$/.exec(input.replace(/[ -]/g,''))
  if (!match) throw fail(400, '请填写有效的中国大陆手机号码。')
  return '+86' + match[1]
}
function realName(input) {
  const name = invalidInput(input) ? '' : input.trim().normalize('NFC')
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .·’'・-]{0,58}\p{L}\p{M}*$/u.test(name)) {
    throw fail(400, '请填写姓名，不要填写证件号码或其他资料。')
  }
  return name
}
function roleOf(value) {
  if (!roles.has(value)) throw fail(400, '角色无效。')
  return value
}
function idOf(value) {
  if (!Number.isSafeInteger(value) || value < 1) throw fail(400, '账号编号无效。')
  return value
}

export function createAuth({db, secret, sendCode, now = Date.now}) {
  if (!(typeof secret === 'string' || Buffer.isBuffer(secret)) || Buffer.byteLength(secret) < 32) {
    throw fail(503, '身份服务缺少安全密钥。')
  }
  const key = label => Buffer.from(hkdfSync('sha256', secret, 'laoshi-council-v1', label, 32))
  const enc = key('identity'), mac = key('blind-index'), otp = key('sms-code')
  const index = (label, value) => createHmac('sha256', mac).update(label + '\0' + value).digest('hex')
  const codeHash = (phoneKey, nonce, code) => createHmac('sha256', otp).update(phoneKey+':'+nonce+':'+code).digest()
  const pin = index('configuration', 'v1')
  // The encrypted fields are bound to their purpose and phone index.
  function seal(text, label) {
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', enc, iv)
    cipher.setAAD(Buffer.from(label))
    return Buffer.concat([iv, cipher.update(text,'utf8'), cipher.final(), cipher.getAuthTag()])
  }
  function open(data, label) {
    try {
      const dec = createDecipheriv('aes-256-gcm', enc, data.subarray(0,12))
      dec.setAAD(Buffer.from(label))
      dec.setAuthTag(data.subarray(-16))
      return Buffer.concat([dec.update(data.subarray(12,-16)), dec.final()]).toString('utf8')
    } catch {
      throw fail(503, '身份资料暂时无法核对，请联系管理员。')
    }
  }
  const get = (sql,...args) => db.prepare(sql).get(...args)
  const run = (sql,...args) => db.prepare(sql).run(...args)
  function tx(fn) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = fn()
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  db.exec(`
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS auth_config (id INTEGER PRIMARY KEY CHECK(id=1), pin TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, alias TEXT NOT NULL UNIQUE,
      phone_key TEXT NOT NULL UNIQUE, phone_box BLOB NOT NULL, name_box BLOB NOT NULL,
      member_key TEXT UNIQUE, role TEXT NOT NULL CHECK(role IN ('resident','verifier','moderator','reviewer','organizer')),
      status TEXT NOT NULL CHECK(status IN ('pending','verified','rejected')),
      reason_box BLOB, terms TEXT NOT NULL DEFAULT '', accepted_at INTEGER, created_at INTEGER NOT NULL,
      reviewed_by INTEGER, reviewed_at INTEGER,
      CHECK ((status='verified') = (member_key IS NOT NULL)),
      CHECK (status='verified' OR role='resident')
    );
    CREATE TABLE IF NOT EXISTS auth_codes (
      phone_key TEXT PRIMARY KEY, nonce TEXT NOT NULL, digest BLOB, expires INTEGER NOT NULL,
      used_attempts INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS auth_rates (
      bucket TEXT NOT NULL, ts INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS auth_rates_ix ON auth_rates(bucket,ts);
    CREATE INDEX IF NOT EXISTS auth_rates_ts ON auth_rates(ts);
    CREATE TABLE IF NOT EXISTS auth_sessions (
      token_digest TEXT PRIMARY KEY, account_id INTEGER NOT NULL UNIQUE REFERENCES accounts(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS auth_consent (
      account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, terms TEXT NOT NULL,
      first_accepted INTEGER NOT NULL, PRIMARY KEY(account_id,terms)
    );
    CREATE TABLE IF NOT EXISTS auth_decisions (
      account_id INTEGER NOT NULL, actor INTEGER, action TEXT NOT NULL, ts INTEGER NOT NULL
    );
  `)
  run('INSERT OR IGNORE INTO auth_config VALUES (1,?)',pin)
  if (get('SELECT pin FROM auth_config WHERE id=1').pin !== pin) throw fail(503,'身份服务密钥与现有资料不符。')
  const account = id => get('SELECT * FROM accounts WHERE id=?',id)
  function publicUser(row) {
    if (!row) return null
    const {id,alias,role,status,terms} = row
    const reason = row.reason_box ? open(row.reason_box, 'reason:'+row.phone_key) : ''
    return {id,alias,role,status,reason,terms}
  }
  // Server-local only. The forum must check the reader and the item visibility
  // before asking for a name. A phone number is never part of the result.
  function realNameFor(id) {
    const row=get("SELECT phone_key,name_box FROM accounts WHERE id=? AND status='verified'",idOf(id))
    if (!row) throw fail(403,'此账号尚未完成身份核验。')
    return open(row.name_box,'name:'+row.phone_key)
  }
  function memberIndex(input) {
    const ref = invalidInput(input) ? '' : input.normalize('NFKC').trim().replace(/\s+/g,'').toUpperCase()
    if (!ref || ref.length > 80 || /\d{11}/.test(ref)) throw fail(400,'请输入名册内部编号，勿用证件号或手机号。')
    const hash = index('member',ref)
    if (get('SELECT 1 FROM accounts WHERE member_key=?',hash)) throw fail(409,'该名册编号已核验，请线下核对原有账号。')
    return hash
  }
  function insertAccount(phone, name, role, member, ts) {
    const p = index('phone',phone)
    const alias = '村民-' + randomBytes(5).toString('hex').toUpperCase()
    return run(`INSERT INTO accounts (alias,phone_key,phone_box,name_box,role,member_key,status,created_at)
      VALUES (?,?,?,?,?,?,?,?)`,
      alias,p,seal(phone,'phone:'+p),seal(name,'name:'+p),role,member,member?'verified':'pending',ts).lastInsertRowid
  }
  function sweep(t = now()) {
    run('DELETE FROM auth_codes WHERE expires<=?',t)
    run('DELETE FROM auth_sessions WHERE expires<=?',t)
    run('DELETE FROM auth_rates WHERE ts<=?',t-day)
  }
  function limit(action, ip, phoneKey, ts) {
    if (invalidInput(ip) || !ip.trim()) throw fail(400,'无法核对访问来源，请稍后再试。')
    const ipKey = index('ip',ip.trim().toLowerCase())
    const checks = action==='sms'
      ? [['sms-p',phoneKey,minute,1], ['sms-p',phoneKey,hour,5], ['sms-p',phoneKey,day,10],
         ['sms-i',ipKey,10*minute,15], ['sms-i',ipKey,day,100]]
      : [['login-i',ipKey,10*minute,45], ['login-p',phoneKey,10*minute,15]]
    const charge = new Set()
    for (const [kind, subject, interval, maximum] of checks) {
      const bucket = kind + ':' + subject
      if (get('SELECT COUNT(*) AS n FROM auth_rates WHERE bucket=? AND ts>?',bucket,ts-interval).n>=maximum) throw retry()
      charge.add(bucket)
    }
    for (const bucket of charge) run('INSERT INTO auth_rates VALUES (?,?)',bucket,ts)
  }

  async function requestCode(rawPhone,ip) {
    if (typeof sendCode!=='function') throw unavailable()
    const phone = phoneOf(rawPhone), p = index('phone',phone), ts = now()
    const nonce = randomBytes(16).toString('hex')
    const code = String(randomInt(1_000_000)).padStart(6,'0')
    // Commit the quota and pending nonce before starting an external operation.
    tx(()=>{
      sweep(ts)
      limit('sms',ip,p,ts)
      run('INSERT OR REPLACE INTO auth_codes (phone_key,nonce,expires) VALUES (?,?,?)',p,nonce,ts+otpLife)
    })
    try {
      if (await sendCode(phone,code) === false) throw unavailable()
    } catch {
      run('DELETE FROM auth_codes WHERE phone_key=? AND nonce=?',p,nonce)
      throw unavailable()
    }
    const sent = now()
    const changed = run('UPDATE auth_codes SET digest=?,expires=? WHERE phone_key=? AND nonce=? AND expires>?',
      codeHash(p,nonce,code),sent+otpLife,p,nonce,sent)
    if (!changed.changes) throw fail(409,'验证码已失效，请使用最近一次发送的验证码。')
    return {ok:true,expiresIn:otpLife/1000,retryAfter:60}
  }

  function login({phone:rawPhone,code,name,terms,privacy,ip}={}) {
    if (terms!==VERSION || privacy!==true) throw fail(400,'请先阅读并同意当前发言公约和个人信息处理说明。')
    const phone = phoneOf(rawPhone), p = index('phone',phone), ts = now()
    if (typeof code!=='string' || !/^\d{6}$/.test(code)) throw badCode()
    const result = tx(()=>{
      sweep(ts)
      limit('login',ip,p,ts)
      const challenge = get('SELECT * FROM auth_codes WHERE phone_key=?',p)
      // Login failures must be committed. Do not throw before updating attempts.
      if (!challenge?.digest) return badCode()
      if (!timingSafeEqual(challenge.digest,codeHash(p,challenge.nonce,code))) {
        if (challenge.used_attempts+1 >= maxAttempts) run('DELETE FROM auth_codes WHERE phone_key=?',p)
        else run('UPDATE auth_codes SET used_attempts=used_attempts+1 WHERE phone_key=?',p)
        return badCode()
      }
      const row = get('SELECT id,status FROM accounts WHERE phone_key=?',p)
      let id = row?.id
      if (!row) {
        if (!name) throw fail(422,'首次登记请填写真实姓名。')
        id = insertAccount(phone,realName(name),'resident',null,ts)
      } else if (row.status==='rejected' && name) {
        run(`UPDATE accounts SET status='pending',name_box=?,reason_box=NULL,reviewed_at=NULL,reviewed_by=NULL WHERE id=?`,
          seal(realName(name),'name:'+p),id)
      }
      run('DELETE FROM auth_codes WHERE phone_key=?',p)
      run('UPDATE accounts SET terms=?,accepted_at=? WHERE id=?',VERSION,ts,id)
      run('INSERT OR IGNORE INTO auth_consent VALUES (?,?,?)',id,VERSION,ts)
      const token = randomBytes(32).toString('base64url')
      run('INSERT OR REPLACE INTO auth_sessions VALUES (?,?,?)',sha(token),id,ts+SESSION_SECONDS*1000)
      return {token,user:publicUser(account(id))}
    })
    if (result instanceof Error) throw result
    return result
  }
  function session(token) {
    const key = sessionKey(token)
    if (!key) return null
    return publicUser(get(`SELECT a.* FROM auth_sessions s JOIN accounts a ON a.id=s.account_id
      WHERE s.token_digest=? AND s.expires>? AND a.terms=?`,key,now(),VERSION))
  }
  function logout(token) {
    const key = sessionKey(token)
    if (key) run('DELETE FROM auth_sessions WHERE token_digest=?',key)
    return {ok:true}
  }
  function authorize(user) {
    if (user?.role!=='verifier' || user.status!=='verified' || !Number.isSafeInteger(user.id) ||
        !get("SELECT 1 FROM accounts WHERE id=? AND role='verifier' AND status='verified'",user.id)) {
      throw fail(403,'仅核验人员可以操作。')
    }
  }
  function pending(user) {
    authorize(user)
    return db.prepare("SELECT * FROM accounts WHERE status='pending' ORDER BY id").all().map(row=>({
      ...publicUser(row),name:open(row.name_box,'name:'+row.phone_key),phone:open(row.phone_box,'phone:'+row.phone_key)
    }))
  }
  function verify(user,{id,approve,reason,memberKey}={}) {
    return tx(()=>{
      authorize(user)
      if (idOf(id)===user.id) throw fail(403,'不能核验自己的账户。')
      if (typeof approve!=='boolean') throw fail(400,'请选择核验结果。')
      const row = account(id)
      if (row?.status!=='pending') throw fail(409,'此申请不在待核验队列。')
      const member = approve ? memberIndex(memberKey) : null
      if (!approve && (invalidInput(reason) || !reason.trim() || reason.length>240 || /\d{7,}/.test(reason))) {
        throw fail(400,'请提供不超过240字的退回理由，勿写联系方式和证件号。')
      }
      run('UPDATE accounts SET status=?,member_key=?,reason_box=?,reviewed_at=?,reviewed_by=? WHERE id=?',
        approve?'verified':'rejected',member,approve?null:seal(reason.trim(),'reason:'+row.phone_key),now(),user.id,id)
      run('INSERT INTO auth_decisions VALUES (?,?,?,?)',id,user.id,approve?'approve':'reject',now())
      return publicUser(account(id))
    })
  }
  // The following methods must never be wired to a public route.
  function setRole(id,role) {
    return tx(()=>{
      if (account(idOf(id))?.status!=='verified') throw fail(409,'须先完成身份核验。')
      run('UPDATE accounts SET role=? WHERE id=?',roleOf(role),id)
      run('DELETE FROM auth_sessions WHERE account_id=?',id)
      run('INSERT INTO auth_decisions VALUES (?,NULL,?,?)',id,'role:'+role,now())
      return publicUser(account(id))
    })
  }
  function provision({phone:rawPhone,name,role,memberKey}={}) {
    return tx(()=>{
      const phone = phoneOf(rawPhone)
      if (get('SELECT 1 FROM accounts WHERE phone_key=?',index('phone',phone))) throw fail(409,'该手机号已登记。')
      const id = insertAccount(phone,realName(name),roleOf(role),memberIndex(memberKey),now())
      run('INSERT INTO auth_decisions VALUES (?,NULL,?,?)',id,'provision:'+role,now())
      return publicUser(account(id))
    })
  }
  return {requestCode,login,session,logout,pending,verify,setRole,provision,sweep,realNameFor}
}
