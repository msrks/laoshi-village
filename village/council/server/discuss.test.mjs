import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {createForum} from './discuss.mjs'

const version='test-1', topics=[{id:'house',title:'住房需求',body:'怎样确定先后次序？'}]
function setup(t) {
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  let time=1800000000000
  db.exec('CREATE TABLE accounts(id INTEGER PRIMARY KEY,role TEXT,status TEXT,alias TEXT,name TEXT,phone TEXT)')
  const [a,b,m,n,r,s,o,v]=['resident','resident','moderator','moderator','reviewer','reviewer','organizer','verifier'].map((role,i)=>{
    const user={id:i+1,role,status:'verified',alias:'村民'+(i+1),terms:version}
    db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?,?)').run(user.id,role,'verified',user.alias,'测试姓名'+user.id,'00000000000')
    return user
  })
  const realNameFor=id=>db.prepare('SELECT name FROM accounts WHERE id=?').get(id).name
  const {state,act}=createForum({db,topics,version,realNameFor,now:()=>time})
  function post(user,body='我不同意按出价分配。',privateFlag=false,topicId='other') {
    return act(user,'post',{topicId,private:privateFlag,body,publicConsent:!privateFlag,privateConsent:privateFlag}).id
  }
  const moderate=(id,decision='publish',user=m)=>act(user,'moderate',{id,decision,reason:'具体处理说明',rule:'公约第3条'})
  const appeal=(id,user=a)=>act(user,'appeal',{id,reason:'这是对方案的批评。'})
  const review=(id,decision='restore',user=r)=>act(user,'review',{id,decision,reason:'复核具体说明'})
  const report=(id,user=b)=>act(user,'report',{id,reason:'请核实发言。'})
  const forward=(id,redacted='请研究房屋维修补助。',user=v)=>act(user,'forward',{id,redacted,confirmed:true})
  return {db,a,b,m,n,r,s,o,v,act,state,post,moderate,appeal,review,report,forward,realNameFor,tick:(ms=10000)=>time+=ms,now:()=>time}
}
const denied=(cb,status)=>assert.throws(cb,e=>e.status===status)
test('未核验、未签约、越权与陈旧会话均不得取得留言或操作',t=>{
  const {a,act,state,v,db}=setup(t)
  denied(()=>state(null),401)
  for(const u of [{...a,status:'pending'},{...a,role:'moderator'},{...a,terms:'旧版'},{...a,id:30}]){
    denied(()=>state(u),403)
    denied(()=>act(u,'topic',{}),403)
  }
  denied(()=>act(v,'topic',{title:'议题',body:'这是议题'}),403)
  db.prepare("UPDATE accounts SET status='rejected' WHERE id=?").run(a.id)
  denied(()=>state(a),403)
})
test('议题默认关闭，只能由小组开启、关闭和回应，重启不覆盖已发布决定',t=>{
  const {db,a,o,m,act,state,post,realNameFor}=setup(t)
  assert.equal(state(a).topics[0].open,false)
  denied(()=>post(a,'内容',false,'house'),409)
  denied(()=>post(a,'内容',false,'missing'),404)
  denied(()=>act(m,'setTopic',{id:'house',open:true}),403)
  denied(()=>act(o,'setTopic',{id:'house',open:'false'}),400)
  act(o,'setTopic',{id:'house',open:true})
  const id=post(a,'请解释排序依据。',false,'house')
  assert.equal(state(o).posts.length,0)
  assert.equal(state(o).queue.length,0)
  assert.equal(state(a).mine[0].status,'pending')
  assert.equal(state(m).queue[0].alias,a.alias)
  act(m,'moderate',{id,decision:'publish'})
  assert.deepEqual(Object.keys(state(o).posts[0]).sort(),['body','createdAt','id','name','topicId'])
  assert.equal(state(o).posts[0].name,realNameFor(a.id))
  act(o,'setTopic',{id:'house',open:false,summary:'先公开审核标准。'})
  const custom=act(o,'topic',{title:'道路',body:'怎样养护？'}).id
  assert.equal(state(a).topics.find(x=>x.id===custom).open,false)
  const reopened=createForum({db,topics,version,realNameFor})
  assert.equal(reopened.state(a).topics[0].summary,'先公开审核标准。')
  assert.equal(reopened.state(a).posts.length,1)
  denied(()=>post(a,'内容',false,'house'),409)
})
test('逐条选择、明确同意，不可双选。旧版无授权记录不得补公开姓名或转交',t=>{
  const {db,a,b,o,m,v,state,act,moderate,forward,now}=setup(t)
  for(const direct of [true,false]){
    for(const consent of [{},{publicConsent:true,privateConsent:true},{publicConsent:direct,privateConsent:!direct},
      {publicConsent:'true',privateConsent:'true'},{publicConsent:null,privateConsent:null}]) {
      denied(()=>act(a,'post',{topicId:'other',private:direct,body:'这条记录不能写入',...consent}),400)
    }
  }
  assert.equal(state(a).mine.length,0)
  for(const status of ['published','private','pending']){
    const {lastInsertRowid:id}=db.prepare('INSERT INTO forum_posts(topic_id,author_id,body,created_at,status) VALUES(?,?,?,?,?)')
      .run('other',a.id,'未作逐条授权',now(),status)
    denied(()=>moderate(id),404)
    denied(()=>forward(id),404)
  }
  for(const viewer of [b,o,m,v]) assert(!JSON.stringify(state(viewer)).includes('未作逐条授权'))
  assert.equal(state(a).mine.length,3)
})
test('私下原文只交管理员，人工改写后以随机案号转交小组，答复仅回本人',t=>{
  const {db,a,b,o,m,r,v,state,act,post,moderate,report,appeal,review,forward,realNameFor,now,tick}=setup(t)
  const body='我家门口的房屋漏水，能否申请维修补贴？'
  const id=post(a,body,true,'house')
  const submitted=now()
  for(const u of [b,m,r,o]){
    assert(!JSON.stringify(state(u)).includes(body))
    assert(!JSON.stringify(state(u)).includes(realNameFor(a.id)))
    assert.equal(state(u).privateQueue.length,0)
  }
  assert.deepEqual(state(v).privateQueue,[{id,topicId:'house',body,createdAt:submitted,name:realNameFor(a.id)}])
  assert.equal(state(o).inbox.length,0)
  assert.equal(state(a).mine[0].private,true)
  assert.equal(state(a).mine[0].forwardedAt,null)
  denied(()=>moderate(id),404)
  denied(()=>report(id),404)
  denied(()=>appeal(id),404)
  denied(()=>review(id),404)
  denied(()=>act(o,'reply',{id,body:'抢答'}),404)
  denied(()=>act(v,'forward',{id,redacted:'未确认'}),400)
  for(const u of [a,m,r,o]) denied(()=>forward(id,undefined,u),403)
  for(const bad of [body,'收到原文'+body,'测试 姓名 １的意见',a.alias,'村民-09aBCd78aa','１３８-００００-００００','太'.repeat(1201)]){
    denied(()=>forward(id,bad),400)
  }
  assert.equal(state(o).inbox.length,0)
  tick()
  const redacted='是否有可供申请的住房维修补贴？'
  forward(id,redacted)
  denied(()=>forward(id),409)
  assert.equal(state(v).privateQueue.length,0)
  assert.equal(state(a).mine[0].forwardedAt,now())
  const first=state(o).inbox[0]
  assert.match(first.id,/^C-[a-f\d-]{36}$/)
  assert.deepEqual({...first},{id:first.id,topicId:'house',body:redacted,createdAt:now(),reply:'',repliedAt:null})
  assert(!JSON.stringify(state(o)).includes(body))
  assert(!JSON.stringify(state(o)).includes(String(submitted)))
  assert(!JSON.stringify(state(o)).includes(a.alias))
  denied(()=>act(m,'reply',{id:first.id,body:'越权'}),403)
  denied(()=>act(o,'reply',{id,body:'猜测原编号'}),404)
  denied(()=>act(o,'reply',{id:first.id,body:'13800000000'}),400)
  tick()
  const second=post(a,'请问村里的道路由谁维修？',true)
  forward(second,'咨询村道养护责任分工。')
  assert.notEqual(state(o).inbox[0].id,first.id)
  assert.equal(act(o,'reply',{id:first.id,body:'已收到'}).id,first.id)
  assert.equal(state(a).mine.find(x=>x.id===id).reply,'已收到')
  assert.equal(state(a).mine.find(x=>x.id===second).reply,'')
  for(const u of [b,m,r,v]) assert(!JSON.stringify(state(u)).includes('已收到'))
  denied(()=>act(o,'reply',{id:first.id,body:'重写'}),409)
  assert.equal(db.prepare("SELECT count(*) AS n FROM forum_events WHERE outcome='private'").get().n,2)
  assert.equal(db.prepare("SELECT count(*) AS n FROM forum_permissions WHERE audience='private' AND version=?").get(version).n,2)
  assert(!JSON.stringify(db.prepare('SELECT * FROM forum_events').all()).includes(body))
})
test('管理员不得自转交，变更角色不能给自己或经自己转交的意见答复',t=>{
  const {db,a,o,v,act,post,forward,state}=setup(t)
  const own=post(v,'请维修路灯。',true)
  assert.equal(state(v).privateQueue.length,0)
  denied(()=>forward(own),403)
  const id=post(a,'有需要修缮的地方。',true)
  forward(id)
  const ref=state(o).inbox[0].id
  for(const user of [a,v]){
    db.prepare("UPDATE accounts SET role='organizer' WHERE id=?").run(user.id)
    const officer={...user,role:'organizer'}
    assert.equal(state(officer).inbox.length,0)
    denied(()=>act(officer,'reply',{id:ref,body:'违规办理'}),404)
  }
})
test('先审、举报、回避、禁言、申诉和恢复原文均有记录',t=>{
  const {a,b,m,n,r,s,o,v,db,act,state,post,moderate,appeal,review,report,tick,now}=setup(t)
  const id=post(a)
  denied(()=>report(id),404)
  moderate(id)
  denied(()=>moderate(id,'hide'),404)
  report(id,m)
  report(id,r)
  report(id)
  denied(()=>report(id),409)
  assert.equal(state(m).queue.length,0)
  assert.equal(state(n).queue[0].reports.length,3)
  assert.deepEqual(Object.keys(state(n).queue[0].reports[0]).sort(),['createdAt','reason'])
  denied(()=>moderate(id,'mute7'),403)
  denied(()=>act(n,'moderate',{id,decision:'publish'}),400)
  moderate(id,'mute7',n)
  assert.equal(state(a).mutedUntil,now()+7*86400000)
  assert.equal(state(b).posts.length,0)
  assert.equal(state(b).myReports[0].status,'resolved')
  assert(state(b).myReports[0].feedback.includes('撤下'))
  denied(()=>appeal(id,b),404)
  appeal(id)
  denied(()=>appeal(id),409)
  assert.equal(state(r).appeals.length,0)
  denied(()=>review(id,'restore',r),403)
  assert.equal(state(s).appeals[0].appealReason,'这是对方案的批评。')
  assert.equal(state(a).mine[0].appealStatus,'pending')
  for(const u of [m,n,o,v,b]) assert.equal(state(u).appeals.length,0)
  tick()
  denied(()=>post(a),403)
  post(a,'要补充一点。',true)
  review(id,'restore',s)
  denied(()=>review(id,'uphold',s),404)
  assert.equal(state(a).mutedUntil,0)
  assert.equal(state(a).mine.find(p=>p.id===id).appealResult,'复核具体说明')
  assert(state(b).myReports[0].feedback.includes('恢复'))
  assert.equal(state(b).posts[0].id,id)
  for(const u of [a,b,m,n,r,s,o,v]){
    const {posts,privateQueue,...rest}=state(u)
    assert.equal(posts[0].name,'测试姓名1')
    assert(!/测试姓名/.test(JSON.stringify(rest)))
    assert(!/"00000000000"|author_id|moderator_id|reporter_id/.test(JSON.stringify(state(u))))
  }
  const count=db.prepare('SELECT count(*) AS n FROM forum_events').get().n
  assert.equal(count,9)
  assert.throws(()=>db.exec("UPDATE forum_events SET actor=99"),/append-only/)
  assert.throws(()=>db.exec("DELETE FROM forum_events"),/append-only/)
})
test('多条处分独立计算，期限结束不丧失申诉机会',t=>{
  const {a,b,state,post,moderate,appeal,review,tick,now,report}=setup(t)
  const x=post(a)
  tick()
  const y=post(a,'另一条意见。')
  const z=post(b)
  moderate(z)
  moderate(x,'mute1')
  moderate(y,'mute7')
  report(z,a)
  appeal(y)
  review(y,'revise')
  assert.equal(state(a).mutedUntil,now()+86400000)
  assert.equal(state(a).mine[0].status,'revise')
  tick(8*86400000)
  assert.equal(state(a).mutedUntil,0)
  appeal(x)
  review(x,'uphold')
  assert.equal(state(a).mine.find(p=>p.id===x).status,'hidden')
  post(a,'调整表达后重新提交。')
})
test('不同身份不得自审、复核原决定或改写私信',t=>{
  const {db,m,n,state,post,moderate,appeal,review}=setup(t)
  const id=post(m)
  assert.equal(state(m).queue.length,0)
  denied(()=>moderate(id),403)
  moderate(id,'revise',n)
  appeal(id,m)
  for(const u of [m,n]){
    db.prepare("UPDATE accounts SET role='reviewer' WHERE id=?").run(u.id)
    const reviewer={...u,role:'reviewer'}
    denied(()=>review(id,'restore',reviewer),403)
    assert.equal(state(reviewer).appeals.length,0)
  }
})
test('自由发言、举报、议题标题和回复均作输入检查，防止串号和越权改写',t=>{
  const {a,b,m,o,state,act,post,moderate,tick}=setup(t)
  for(const body of ['','电话 １３８－００００－００００','收件号 111111-19900101-123X','一'.repeat(1201),'\u200b']){
    denied(()=>post(a,body),400)
  }
  denied(()=>act(o,'topic',{title:'a'.repeat(81),body:'自由意见'}),400)
  denied(()=>act(a,'post',{topicId:'other',private:'false',body:'伪造布尔值'}),400)
  const id=act(a,'post',{topicId:'other',private:false,publicConsent:true,body:"我不同意 'or'1'='1",author_id:b.id,status:'published'}).id
  assert.equal(state(a).mine[0].status,'pending')
  denied(()=>act(m,'moderate',{id,decision:'hide'}),400)
  denied(()=>act(m,'moderate',{id:'1 or 1=1',decision:'publish'}),400)
  moderate(id)
  denied(()=>act(b,'report',{id,reason:'x'.repeat(501)}),400)
  denied(()=>act(m,'DROP TABLE',{}),400)
  denied(()=>post(a),429)
  for(let i=1;i<30;i++){tick();post(a)}
  tick()
  denied(()=>post(a),429)
  assert.equal(state(a).mine.length,30)
})
test('写审计失败，变更整体回滚',t=>{
  const {db,state,a,post}=setup(t)
  db.exec("CREATE TRIGGER no_events BEFORE INSERT ON forum_events BEGIN SELECT RAISE(ABORT,'audit denied'); END")
  assert.throws(()=>post(a),/audit denied/)
  assert.equal(state(a).mine.length,0)
})

test('集成：从短信登录、名册核验，到实际议题、审核与撤销会话',async t=>{
  const {createAuth,VERSION}=await import('./auth.mjs')
  const {seedTopics}=await import('../agenda.mjs')
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  let time=1800000000000,code
  const now=()=>time
  const auth=createAuth({db,secret:'test-only-'.repeat(4),now,sendCode:async (phone,c)=>{code=c}})
  const forum=createForum({db,topics:seedTopics,version:VERSION,now,realNameFor:auth.realNameFor})
  const ip='192.0.2.13'
  async function signin(n,role){
    const phone='1380000010'+n,name='测试村民'+String.fromCharCode(65+n)
    if(role) auth.provision({name,phone,role,memberKey:'STAFF-'+n})
    await auth.requestCode(phone,ip)
    return auth.login({phone,name,ip,code,privacy:true,terms:VERSION})
  }
  const verifier=await signin(1,'verifier'),organizer=await signin(2,'organizer'),moderator=await signin(3,'moderator'),participant=await signin(4)
  denied(()=>forum.state(auth.session(participant.token)),403)
  auth.verify(auth.session(verifier.token),{id:participant.user.id,approve:true,memberKey:'VILLAGE-123'})
  const resident=auth.session(participant.token)
  assert.equal(forum.state(resident).topics.length,seedTopics.length)
  assert(forum.state(resident).topics.every(t=>!t.open))
  const topicId=seedTopics[0].id
  forum.act(auth.session(organizer.token),'setTopic',{id:topicId,open:true})
  const {id}=forum.act(resident,'post',{topicId,private:false,publicConsent:true,body:'建议公示依据，并提供线下补正机会。'})
  forum.act(auth.session(moderator.token),'moderate',{id,decision:'publish'})
  assert.equal(forum.state(resident).posts[0].name,'测试村民E')
  assert(!JSON.stringify(forum.state(resident)).includes(resident.alias))
  time+=11000
  const issue=forum.act(resident,'post',{topicId,private:true,privateConsent:true,body:'我家房屋已不能居住，请问能否优先？'})
  assert.equal(forum.state(auth.session(verifier.token)).privateQueue[0].name,'测试村民E')
  assert.equal(forum.state(auth.session(organizer.token)).inbox.length,0)
  time+=30000
  forum.act(auth.session(verifier.token),'forward',{id:issue.id,redacted:'建议明确危房住户的优先条件。',confirmed:true})
  const inbox=forum.state(auth.session(organizer.token)).inbox
  assert(!/测试村民|我家房屋|村民-|VILLAGE|13800000104/.test(JSON.stringify(inbox)))
  forum.act(auth.session(organizer.token),'reply',{id:inbox[0].id,body:'已加入征求意见清单。'})
  assert.equal(forum.state(resident).mine[0].reply,'已加入征求意见清单。')
  assert.equal(forum.state(resident).posts.length,1)
  auth.logout(participant.token)
  denied(()=>forum.state(auth.session(participant.token)),401)
})
