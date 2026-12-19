// Laoshi council. Only the HTTP layer supplies the user, obtained from auth.session().
import {randomUUID} from 'node:crypto'

const HOUR = 3600000, DAY = 24 * HOUR
const roles = new Set(['resident','verifier','moderator','reviewer','organizer'])
const decisions = new Set(['publish','revise','hide','mute1','mute7'])
const reviews = new Set(['restore','uphold','revise'])
function fail(message, status=400) {
  throw Object.assign(new Error(message), {status})
}
function guard(condition, message='无权执行此操作。', status=403) {
  if (!condition) fail(message, status)
}
function compact(value) {
  return value.normalize('NFKC').replace(/[\s\p{P}\p{S}]/gu,'').toLowerCase()
}
function text(value,label,max=1200,optional=false) {
  if (optional && value == null) return ''
  if (typeof value !== 'string') fail('请填写'+label+'。')
  const clean=value.replace(/\r\n?/g,'\n').trim()
  if (!clean && !optional) fail('请填写'+label+'。')
  if (Array.from(clean).length>max) fail(label+'不能超过'+max+'字。')
  if (/[\p{Cf}\p{Cs}\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/u.test(clean)) fail('请清除隐藏字符。')
  if (/1[3-9]\d{9}|[1-9]\d{14}/.test(compact(clean))) fail('请移除手机号码、证件号码或其他长串数字。')
  return clean
}
function topicKey(value) {
  if (typeof value!=='string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(value)) fail('议题编号无效。')
  return value
}
function postKey(value) {
  if (typeof value==='string' && /^[1-9]\d{0,15}$/.test(value)) value=Number(value)
  if (!Number.isSafeInteger(value)||value<=0) fail('留言编号无效。')
  return value
}
function bool(value) {
  if (typeof value!=='boolean') fail('请选择明确的选项。')
  return value
}

export function createForum({db,topics=[],now=Date.now,version,realNameFor}) {
  if(typeof version!=='string'||!version.trim()) throw Error('议事公约版本不可为空。')
  if(typeof realNameFor!=='function') throw Error('需由身份服务提供核验姓名。')
  const all=(sql,...args)=>db.prepare(sql).all(...args)
  const get=(sql,...args)=>db.prepare(sql).get(...args)
  const run=(sql,...args)=>db.prepare(sql).run(...args)
  function transaction(write,work) {
    db.exec(write?'BEGIN IMMEDIATE':'BEGIN')
    try {
      const answer=work()
      db.exec('COMMIT')
      return answer
    } catch(error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  // accounts is owned by the authentication service and may be a view.
  db.exec('PRAGMA foreign_keys=ON')
  transaction(true,()=>{
    db.exec(`
      CREATE TABLE IF NOT EXISTS forum_topics(
        id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL,
        open INTEGER NOT NULL DEFAULT 0 CHECK(open IN (0,1)),
        summary TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS forum_posts(
        id INTEGER PRIMARY KEY, topic_id TEXT NOT NULL, author_id INTEGER NOT NULL,
        body TEXT NOT NULL, created_at INTEGER NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('pending','published','hidden','revise','private')),
        reply TEXT NOT NULL DEFAULT '', replied_at INTEGER,
        case_id INTEGER REFERENCES forum_cases(id)
      ) STRICT;
      -- No automatic consent for records created before named publication was introduced.
      CREATE TABLE IF NOT EXISTS forum_permissions(
        post_id INTEGER PRIMARY KEY REFERENCES forum_posts(id),
        audience TEXT NOT NULL CHECK(audience IN ('public','private')),
        version TEXT NOT NULL, accepted_at INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS forum_sends(
        post_id INTEGER PRIMARY KEY REFERENCES forum_posts(id), case_ref TEXT NOT NULL UNIQUE,
        redacted TEXT NOT NULL, forwarded_by INTEGER NOT NULL, forwarded_at INTEGER NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS forum_cases(
        id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES forum_posts(id),
        moderator_id INTEGER NOT NULL, decided_at INTEGER NOT NULL,
        decision TEXT NOT NULL, rule TEXT NOT NULL, reason TEXT NOT NULL,
        mute_until INTEGER NOT NULL DEFAULT 0, appeal TEXT NOT NULL DEFAULT '',
        appealed_at INTEGER, reviewed_at INTEGER, reviewer_id INTEGER,
        review_decision TEXT NOT NULL DEFAULT '', review_reason TEXT NOT NULL DEFAULT ''
      ) STRICT;
      CREATE TABLE IF NOT EXISTS forum_reports(
        id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES forum_posts(id),
        reporter_id INTEGER NOT NULL, reason TEXT NOT NULL, created_at INTEGER NOT NULL,
        case_id INTEGER REFERENCES forum_cases(id), resolved_at INTEGER, feedback TEXT NOT NULL DEFAULT ''
      ) STRICT;
      CREATE TABLE IF NOT EXISTS forum_events(
        id INTEGER PRIMARY KEY, actor INTEGER NOT NULL, action TEXT NOT NULL,
        item TEXT NOT NULL, occurred_at INTEGER NOT NULL, outcome TEXT NOT NULL
      ) STRICT;
      CREATE TRIGGER IF NOT EXISTS forum_no_change BEFORE UPDATE ON forum_events
        BEGIN SELECT RAISE(ABORT,'append-only'); END;
      CREATE TRIGGER IF NOT EXISTS forum_no_delete BEFORE DELETE ON forum_events
        BEGIN SELECT RAISE(ABORT,'append-only'); END;
      CREATE INDEX IF NOT EXISTS forum_events_actor ON forum_events(actor,action,occurred_at);
      CREATE INDEX IF NOT EXISTS forum_by_author ON forum_posts(author_id,created_at);
      CREATE INDEX IF NOT EXISTS forum_by_status ON forum_posts(status,id);
      CREATE INDEX IF NOT EXISTS forum_appeals ON forum_cases(appealed_at) WHERE reviewed_at IS NULL;
      CREATE INDEX IF NOT EXISTS forum_reporter ON forum_reports(reporter_id,created_at);
      CREATE UNIQUE INDEX IF NOT EXISTS forum_open_report ON forum_reports(post_id,reporter_id) WHERE case_id IS NULL;
    `)
    for (const t of topics) {
      const id=topicKey(t.id)
      if (id==='other') fail('自由意见是保留编号。')
      run('INSERT OR IGNORE INTO forum_topics(id,title,body,created_at) VALUES(?,?,?,?)',
        id,text(t.title,'议题标题',80),text(t.body,'议题正文'),now())
    }
  })
  function identify(u) {
    guard(Number.isSafeInteger(u?.id),'请先登录。',401)
    const a=get('SELECT id,role,status FROM accounts WHERE id=?',u.id)
    guard(a?.status==='verified' && u.status==='verified' && a.role===u.role && roles.has(a.role),'请先通过村民身份核验。')
    guard(u.terms===version,'请阅读并同意当前版本的议事公约。')
    return a
  }
  function muted(id,time) {
    return get(`SELECT coalesce(max(c.mute_until),0) AS end
      FROM forum_posts p JOIN forum_cases c ON c.id=p.case_id
      WHERE p.author_id=? AND c.review_decision IN ('','uphold') AND c.mute_until>?`,id,time).end
  }
  function nameFor(author) {
    const value=realNameFor(author)
    guard(typeof value==='string' && value.trim().length>0,'无法核验署名。',503)
    return value
  }
  function state(user) {
    return transaction(false,()=>{
      const {id,role}=identify(user)
      // Resolve names only after checking this reader and the individual consent receipt.
      const names=new Map()
      const withName=({author_id,...row})=>{
        if(!names.has(author_id)) names.set(author_id,nameFor(author_id))
        return {...row,name:names.get(author_id)}
      }
      const result={
        topics:all('SELECT id,title,body,open,summary FROM forum_topics ORDER BY rowid').map(t=>({...t,open:!!t.open})),
        posts:all(`SELECT p.id,p.topic_id AS topicId,p.body,p.created_at AS createdAt,p.author_id
          FROM forum_posts p JOIN accounts a ON a.id=p.author_id AND a.status='verified'
          JOIN forum_permissions g ON g.post_id=p.id AND g.audience='public'
          WHERE p.status='published' ORDER BY p.id DESC`).map(withName),
        mine:all(`SELECT p.id,p.topic_id AS topicId,p.body,p.created_at AS createdAt,p.status,
          p.reply,p.replied_at AS repliedAt,d.forwarded_at AS forwardedAt,coalesce(c.decision,'') AS decision,
          coalesce(c.rule,'') AS rule,coalesce(c.reason,'') AS reason,c.decided_at AS decidedAt,
          CASE WHEN c.review_decision IN ('restore','revise') THEN 0 ELSE coalesce(c.mute_until,0) END AS until,
          CASE WHEN c.reviewed_at IS NOT NULL THEN 'resolved'
            WHEN c.appealed_at IS NOT NULL THEN 'pending' ELSE '' END AS appealStatus,
          coalesce(c.appeal,'') AS appealReason,coalesce(c.review_decision,'') AS reviewDecision,
          coalesce(c.review_reason,'') AS appealResult,c.reviewed_at AS reviewedAt
          FROM forum_posts p LEFT JOIN forum_cases c ON c.id=p.case_id LEFT JOIN forum_sends d ON d.post_id=p.id
          WHERE p.author_id=? ORDER BY p.id DESC`,id).map(p=>({...p,private:p.status==='private'})),
        mutedUntil:muted(id,now()),
        myReports:all(`SELECT p.id,p.topic_id AS topicId,r.reason,r.created_at AS createdAt,
          CASE WHEN r.case_id IS NULL THEN 'pending' ELSE 'resolved' END AS status,
          r.feedback,r.resolved_at AS resolvedAt
          FROM forum_reports r JOIN forum_posts p ON p.id=r.post_id
          WHERE r.reporter_id=? ORDER BY r.id DESC`,id),
        queue:[],appeals:[],privateQueue:[],inbox:[]
      }
      if(role==='moderator') {
        result.queue=all(`SELECT p.id,p.topic_id AS topicId,p.body,p.created_at AS createdAt,a.alias,p.status
          FROM forum_posts p JOIN accounts a ON a.id=p.author_id AND a.status='verified'
          JOIN forum_permissions g ON g.post_id=p.id AND g.audience='public'
          WHERE p.author_id<>?
            AND (p.status='pending' OR (p.status='published' AND EXISTS
              (SELECT 1 FROM forum_reports WHERE post_id=p.id AND case_id IS NULL)))
            AND NOT EXISTS (SELECT 1 FROM forum_reports WHERE post_id=p.id AND reporter_id=? AND case_id IS NULL)
          ORDER BY p.status='published' DESC,p.id`,id,id)
        for(const p of result.queue) p.reports=all(`SELECT reason,created_at AS createdAt FROM forum_reports
          WHERE post_id=? AND case_id IS NULL ORDER BY id`,p.id)
      }
      if(role==='reviewer') {
        result.appeals=all(`SELECT p.id,p.topic_id AS topicId,p.body,p.created_at AS createdAt,a.alias,p.status,
          c.decision,c.rule,c.reason,c.mute_until AS until,c.appeal AS appealReason,c.appealed_at AS appealedAt,
          c.decided_at AS decidedAt FROM forum_posts p JOIN accounts a ON a.id=p.author_id AND a.status='verified'
          JOIN forum_permissions g ON g.post_id=p.id AND g.audience='public'
          JOIN forum_cases c ON p.case_id=c.id
          WHERE c.appealed_at IS NOT NULL AND c.reviewed_at IS NULL
            AND p.author_id<>? AND c.moderator_id<>?
            AND NOT EXISTS (SELECT 1 FROM forum_reports WHERE case_id=c.id AND reporter_id=?)
          ORDER BY c.appealed_at`,id,id,id)
      }
      if(role==='verifier') {
        result.privateQueue=all(`SELECT p.id,p.topic_id AS topicId,p.author_id,p.body,p.created_at AS createdAt
          FROM forum_posts p JOIN accounts a ON a.id=p.author_id AND a.status='verified'
          JOIN forum_permissions g ON g.post_id=p.id AND g.audience='private'
          WHERE p.status='private' AND p.author_id<>? AND p.replied_at IS NULL
            AND NOT EXISTS (SELECT 1 FROM forum_sends WHERE post_id=p.id)
          ORDER BY p.created_at,p.id`,id).map(withName)
      }
      if(role==='organizer') {
        // Per-case random references only. Never send the original text, author ID, alias,
        // national ID, name, registration details, post number or submission time.
        result.inbox=all(`SELECT d.case_ref AS id,p.topic_id AS topicId,d.redacted AS body,
          d.forwarded_at AS createdAt,p.reply,p.replied_at AS repliedAt
          FROM forum_sends d JOIN forum_posts p ON p.id=d.post_id
          JOIN forum_permissions g ON g.post_id=p.id AND g.audience='private'
          WHERE p.status='private' AND p.author_id<>? AND d.forwarded_by<>?
          ORDER BY p.replied_at IS NULL DESC,d.forwarded_at DESC`,id,id)
      }
      return result
    })
  }
  function act(user,action,input={}) {
    return transaction(true,()=>{
      const {id:actor,role}=identify(user)
      if (typeof action!=='string'||!input||typeof input!=='object'||Array.isArray(input)) fail('提交格式有误。')
      const time=now()
      const note=(id,outcome='')=>{
        run('INSERT INTO forum_events(actor,action,item,occurred_at,outcome) VALUES(?,?,?,?,?)',
          actor,action,String(id),time,outcome)
        return {id}
      }
      const restricted=who=>guard(role===who)
      function throttle() {
        const {n,latest}=get('SELECT count(*) n,max(occurred_at) latest FROM forum_events WHERE actor=? AND action=? AND occurred_at>?',actor,action,time-HOUR)
        if(n>=30) fail('这一小时提交次数过多，请稍后再试。',429)
        if(action==='post'&&latest!=null&&latest>time-10000) fail('请间隔10秒再提交。',429)
      }
      if(action==='topic') {
        restricted('organizer')
        const id=randomUUID()
        run('INSERT INTO forum_topics(id,title,body,created_at) VALUES(?,?,?,?)',
          id,text(input.title,'议题标题',80),text(input.body,'议题正文'),time)
        return note(id,'closed')
      }
      if(action==='setTopic') {
        restricted('organizer')
        const id=topicKey(input.id)
        const current=get('SELECT summary FROM forum_topics WHERE id=?',id)
        if(!current) fail('找不到指定议题。',404)
        const open=bool(input.open)
        const summary=input.summary===undefined?current.summary:text(input.summary,'议题回应',1200,true)
        run('UPDATE forum_topics SET open=?,summary=? WHERE id=?',Number(open),summary,id)
        return note(id,open?'open':'closed')
      }
      if(action==='post') {
        const topic=topicKey(input.topicId)
        const direct=bool(input.private)
        const consent=direct?input.privateConsent:input.publicConsent
        const other=direct?input.publicConsent:input.privateConsent
        if(consent!==true || (other!==undefined && other!==false))
          fail(direct?'请仅确认管理员接收实名原文、去除身份信息后转交小组。':'请仅确认本条发言将在通过审核后向已核验村民实名展示。')
        if(topic!=='other') {
          const row=get('SELECT open FROM forum_topics WHERE id=?',topic)
          if(!row) fail('找不到指定议题。',404)
          if(!row.open&&!direct) fail('议题暂未开放。仍可通过私下反馈提交补充意见。',409)
        }
        if(!direct && muted(actor,time)) fail('暂停公开发言期间仍可申诉、举报和提交私下反馈。',403)
        const body=text(input.body,'留言')
        throttle()
        const status=direct?'private':'pending'
        const {lastInsertRowid:id}=run(`INSERT INTO forum_posts(topic_id,author_id,body,created_at,status)
          VALUES(?,?,?,?,?)`,topic,actor,body,time,status)
        run('INSERT INTO forum_permissions(post_id,audience,version,accepted_at) VALUES(?,?,?,?)',
          id,direct?'private':'public',version,time)
        return note(id,status)
      }
      const inaccessible=()=>fail('找不到这条留言或无权查看。',404)
      const conflict=()=>fail('请由与此事无利害关系的其他人员处理。',403)
      if(action==='reply') {
        restricted('organizer')
        const ref=input.id
        if(typeof ref!=='string'||!/^C-[a-f\d-]{36}$/.test(ref)) inaccessible()
        const item=get(`SELECT d.post_id,p.replied_at FROM forum_sends d JOIN forum_posts p ON p.id=d.post_id
          JOIN forum_permissions g ON g.post_id=p.id AND g.audience='private'
          WHERE d.case_ref=? AND p.status='private' AND p.author_id<>? AND d.forwarded_by<>?`,ref,actor,actor)
        if(!item) inaccessible()
        if(item.replied_at!=null) fail('这条反馈已答复。',409)
        run('UPDATE forum_posts SET reply=?,replied_at=? WHERE id=?',text(input.body,'答复'),time,item.post_id)
        return note(ref)
      }
      if(!['forward','report','moderate','appeal','review'].includes(action)) fail('不支持的操作。')
      if(action==='forward') restricted('verifier')
      const id=postKey(input.id)
      const p=get(`SELECT p.*,a.alias FROM forum_posts p JOIN accounts a ON a.id=p.author_id AND a.status='verified'
        JOIN forum_permissions g ON g.post_id=p.id WHERE p.id=? AND g.audience=?`,
        id,action==='forward'?'private':'public')
      if(!p) inaccessible()
      if(action==='forward') {
        if(p.status!=='private') inaccessible()
        if(p.author_id===actor) conflict()
        if(p.replied_at!=null||get('SELECT 1 FROM forum_sends WHERE post_id=?',id)) fail('已办理，请刷新待办。',409)
        if(input.confirmed!==true) fail('请逐项核对脱敏稿，确保不能据此辨认当事人。')
        const redacted=text(input.redacted,'脱敏摘要')
        const summary=compact(redacted), original=compact(p.body)
        if(!summary||summary===original||(original.length>=4&&summary.includes(original)))
          fail('请自行概括问题和建议，不要转发原文。')
        if(summary.includes(compact(nameFor(p.author_id)))||summary.includes(compact(p.alias))||/村民[a-f\d]{10}/u.test(summary))
          fail('请移除姓名和身份编号，并检查是否仍能辨认当事人。')
        run('INSERT INTO forum_sends(post_id,case_ref,redacted,forwarded_by,forwarded_at) VALUES(?,?,?,?,?)',
          id,'C-'+randomUUID(),redacted,actor,time)
        return note(id,'redacted')
      }
      if(p.status==='private') inaccessible()
      if(action==='report') {
        if(p.status!=='published') inaccessible()
        if(p.author_id===actor) fail('不能举报自己的发言。')
        if(get('SELECT 1 FROM forum_reports WHERE post_id=? AND reporter_id=? AND case_id IS NULL',id,actor)) fail('举报已经受理，请等待答复。',409)
        throttle()
        run('INSERT INTO forum_reports(post_id,reporter_id,reason,created_at) VALUES(?,?,?,?)',
          id,actor,text(input.reason,'举报理由',500),time)
        return note(id)
      }
      if(action==='moderate') {
        restricted('moderator')
        const reports=all('SELECT reporter_id FROM forum_reports WHERE post_id=? AND case_id IS NULL',id)
        if(p.status!=='pending' && !(p.status==='published' && reports.length)) inaccessible()
        if(p.author_id===actor||reports.some(r=>r.reporter_id===actor)) conflict()
        const d=input.decision
        if(!decisions.has(d)) fail('请选择有效的处理方式。')
        const optional=d==='publish'&&!reports.length
        const rule=text(input.rule,'适用公约条款',80,optional)
        const reason=text(input.reason,'处理依据与说明',500,optional)
        const status=d==='publish'?'published':d==='revise'?'revise':'hidden'
        const until=d==='mute1'?time+DAY:d==='mute7'?time+7*DAY:0
        const {lastInsertRowid:caseId}=run(`INSERT INTO forum_cases
          (post_id,moderator_id,decided_at,decision,rule,reason,mute_until) VALUES(?,?,?,?,?,?,?)`,
          id,actor,time,d,rule,reason,until)
        run('UPDATE forum_posts SET status=?,case_id=? WHERE id=?',status,caseId,id)
        const feedback=d==='publish'?'经核查，保留该条发言。':d==='revise'?'已撤下，建议作者修改。':'已撤下该条发言。'
        run(`UPDATE forum_reports SET case_id=?,resolved_at=?,feedback=? WHERE post_id=? AND case_id IS NULL`,
          caseId,time,feedback,id)
        return note(id,d)
      }
      if(action==='appeal') {
        if(p.author_id!==actor || !['hidden','revise'].includes(p.status)) inaccessible()
        throttle()
        const r=run(`UPDATE forum_cases SET appeal=?,appealed_at=? WHERE id=? AND appealed_at IS NULL`,
          text(input.reason,'申诉理由',500),time,p.case_id)
        if(!r.changes) fail('本次处理已有申诉记录，请查看进度。',409)
        return note(id)
      }
      restricted('reviewer')
      const c=get('SELECT * FROM forum_cases WHERE id=? AND appealed_at IS NOT NULL AND reviewed_at IS NULL',p.case_id)
      if(!c) inaccessible()
      if(p.author_id===actor||c.moderator_id===actor||get('SELECT 1 FROM forum_reports WHERE case_id=? AND reporter_id=?',c.id,actor)) conflict()
      const d=input.decision
      if(!reviews.has(d)) fail('请选择有效的复核方式。')
      if(d==='restore') text(p.body,'拟恢复的原文')
      run(`UPDATE forum_cases SET reviewer_id=?,reviewed_at=?,review_decision=?,review_reason=? WHERE id=?`,
        actor,time,d,text(input.reason,'复核依据与说明',500),c.id)
      if(d!=='uphold') {
        run('UPDATE forum_posts SET status=? WHERE id=?',d==='restore'?'published':'revise',id)
        run('UPDATE forum_reports SET resolved_at=?,feedback=? WHERE case_id=?',time,
          d==='restore'?'复核后已恢复原文。':'复核后已请作者修改。',c.id)
      }
      return note(id,d)
    })
  }
  return {state,act}
}
