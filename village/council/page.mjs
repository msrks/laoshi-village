import {items,terms,levels,laws} from './agenda.mjs'
export const hallName=['老市议事厅','Village forum']
export function hall({t,tr,esc,img,link,icon,base="",live=null}){
 const title=tr(hallName),lead=t('新一批宅基地怎么分？从申请资格、居住困难谈到费用、权利和监督。也欢迎提出其他村务意见。','How should the next homestead allocation work? Discuss eligibility, need, costs, rights and oversight, or raise another village concern.')
 const nav=(id,label)=>`<a href="#${id}">${label}</a>`
 const first=t('宅基地怎么分？','How should homesteads be allocated?')
 const propose=t('其他意见','Other feedback'),pledge=t('发言公约','Discussion covenant'),appeal=t('处理与申诉','Decisions and appeals')
 const agree=t('我会对自己的话负责，也维护别人表达不同意见的权利。','I take responsibility for my words and defend my neighbours’ right to disagree.')
 const label=d=>String(d+1).padStart(2,'0')
 const step=(h,p)=>`<div><h3>${h}</h3><p>${p}</p></div>`
 const cards=items.map(([id,kind,name,prompt,note],i)=>`<section class="hall-card" id="topic-${id}"><div class="hall-type"><span>${label(i)}</span>${tr(kind)}</div><h3>${tr(name)}</h3><p>${tr(prompt)}</p><details><summary>${t('还要想一想','Things to consider')}</summary><p>${tr(note)}</p></details><a href="#${live?'member':'draft'}" data-pick="${id}" class="more">${live?t('进入村民区','Members'):t('写下我的看法','Draft my view')} ${icon('arrow')}</a></section>`).join('')
 const draft=`<section class="hall-draft" id="draft"><div><span class="kicker">${t('仅在本机','ON THIS DEVICE')}</span><h2>${t('先写下我的意见','Draft my comments')}</h2>
 <p>${t('可以谈具体议题，也可以提其他村务。只提问题也可以。请勿写姓名、电话、房产证号或其他家庭的私事。','Choose a topic or raise another issue. A question alone is welcome. Omit names, contact details and family records.')}</p>
 <p class="hall-fine">${t('此处不提交、不上传、不自动保存。离开前请复制或下载。公用手机用完请清空。','Nothing is sent or saved automatically. Copy or download your draft before leaving. Clear it on shared devices.')}</p></div>
 <div class="hall-writer"><label for="issue">${t('我想谈','Topic')}</label><select id="issue">${items.map(([id,,name],i)=>`<option value="${id}">${label(i)}　${tr(name)}</option>`).join('')}<option value="other">${propose}</option></select>
 <label for="opinion">${t('我的看法或问题','My comment or question')}</label><textarea id="opinion" rows="5" maxlength="1200" autocomplete="off" spellcheck="false" placeholder="${t('我担心的是……理由是……建议小组核实……','What concerns me… Why… What I hope the group will check…')}"></textarea>
 <div class="hall-counter"><span id="draft-status" role="status"></span><output id="count">0 / 1200</output></div><div class="hall-actions">
 <button class="hall-button" id="copy-opinion" type="button">${t('复制意见','Copy draft')}</button><button id="save-opinion" class="hall-button outline" type="button">${t('下载草稿','Save as text')}</button><button id="clear-opinion" type="button">${t('清空','Clear')}</button></div>
 <noscript>${t('请手动选中文字复制，当前浏览器未启用脚本。','Select and copy manually. JavaScript is disabled.')}</noscript></div></section>`
 const body=`<div class="hall"><div class="crumb">${link('')} ${icon('next')} ${title}</div>
 <div class="hall-intro"><div><span class="kicker">${live?esc(live.badge):t('筹备版　 /　公开试阅','PUBLIC DRAFT')}</span><h1>${title}</h1><p>${lead}</p>
 <div class="hall-actions"><a class="hall-button" href="#${live?'member':'topics'}">${live?t('村民登录与发言','Member sign-in'):t('看六个议题','Six questions')} ${icon('down')}</a><a class="hall-button outline" href="#covenant">${pledge}</a></div></div>
 <figure>${img('meeting','cover')}<figcaption>${t('老市村民围坐议事 · 资料照片','Village discussions · Archive photograph')}</figcaption></figure></div>
 <div class="hall-note">${live?esc(live.notice):t('议题和公约尚待居民小组确认。目前可以阅读、起草和下载意见，尚未开通实名注册或正式收件。','The topics and covenant await local confirmation. Read and draft here. Registration and submissions are not open.')}</div>
 <nav class="hall-nav" aria-label="${t('议事厅目录','Forum contents')}">${nav('topics',t('首轮议题','Topics'))}${live?nav('member',t('村民区','Members')):`<a href="#draft" data-pick="other">${propose}</a>`}${nav('covenant',pledge)}${nav('appeal',appeal)}${nav('privacy',t('实名与隐私','Privacy'))}${nav('response',t('意见去向','Follow-up'))}</nav>
 ${live?'<section id="member" aria-label="村民区"><p>正在读取登录状态…</p></section>':''}
 <section class="hall-routes" aria-label="${t('两种参与方式','Two ways to participate')}">
 <p>${t('正式开放后，每次留言由你选择谁能看。点开看示例。','Once open, choose who can read each message. Open either example below.')}</p>
 <div><details><summary>${t('实名公开讨论','Discussion under your real name')}</summary>
 <p>${t('例如，“两户条件相同时，能否公开抽签？”你单独确认署名，初审通过后，已核验的村民能看到你的姓名和原文。外部访客看不到。','For example, “Could equally eligible families draw lots?” Confirm your signature. Verified villagers see your name and words after review. Outside visitors do not.')}</p></details>
 <details><summary>${t('私下反映给管理员','A private message to an administrator')}</summary>
 <p>${t('例如，你想反映某户的材料可能漏登。管理员看到你的实名和原文，去掉姓名、住址和能辨认家庭的细节，再把问题转给居民小组。小组按转办号回复，你在“我的记录”查看。','For example, a household’s file may be missing. An administrator sees your name and text, removes identifying details and forwards a summary. The group replies by case number. Read the reply in your records.')}</p></details></div></section>
 <section class="hall-section" id="topics"><span class="kicker">${t('首轮议题建议','PROPOSED AGENDA')}</span><h2>${first}</h2>
 <p class="hall-blurb">${t('先谈规则，不在网上点名评谁家。议事厅不受理宅基地申请。能在这里发言，不等于符合申请资格。没留言不算同意，也不算放弃。','Discuss the rules without naming households. Forum access does not establish eligibility. This is not an application channel. Silence is neither consent nor a waiver.')}</p>
 ${live?'':`<a class="hall-guide" href="${base}pdf/council-guide.pdf">${icon('file')} ${t('下载线下议事手册（PDF，6页） · 第4页可单独复印','Meeting handbook in Chinese · PDF, 6 pages · Copy page 4 for feedback')}</a>`}
 <div class="hall-grid">${cards}</div>
 <details class="hall-law"><summary>${t('先核实哪些政策和事实？','What needs verification first?')}</summary>
 <p>${t('请居民小组先向海头镇核实本轮适用的组织与决策程序、集体成员和分户条件、可用存量地、选址与规划、道路及配套是否计入面积、可供户数和收费依据。本页没有公布批准地块、名额、价格或申请名单。','First verify the responsible body, membership, household rules, existing land, planning, roads, capacity and any proposed charges with Haitou. No sites, quotas, prices or applicants are approved here.')}</p>
 <p>${t('若属于农村集体经济组织依法决定的宅基地使用方案，应由该组织成员大会决定。具体申请另按法定程序集体讨论、公示，报乡镇审核批准。老市居民小组的具体职责需先确认。网上讨论不代替这些程序。','Where a rural collective economic organisation decides a homestead use plan, its members’ assembly decides. Individual applications follow the statutory collective discussion, disclosure and township approval process. Verify the local group’s role separately.')}</p>
 ${laws.slice(0,4).map(([zh,en,url])=>`<a href="${url}" target="_blank" rel="noreferrer">${t(zh,en)} ${icon('out')}</a>`).join('')}</details></section>
 ${live?'':draft}
 <section id="covenant" class="hall-section"><span class="kicker">${t('公约草案　 /　第二版','DRAFT 02')}</span><h2>${t('老市议事厅发言公约','Discussion covenant')}</h2>
 <blockquote>${agree}</blockquote>
 <div class="hall-terms">${terms.map(([name,text],i)=>`<div><span>${label(i)}</span>${step(tr(name),tr(text))}</div>`).join('')}</div>
 <p class="hall-example">${t('比如，问“谁参加了评审？亲属有没有回避？”应当保留。骂人或贴出别人家的证件，应处理伤人的部分，同时保留对回避制度的质疑。','For instance, asking who reviewed an application and whether relatives stepped aside is welcome. Remove abuse or private records while keeping the right to challenge conflicts of interest.')}</p>
 <button type="button" data-print class="hall-button outline">${t('打印公约及申诉办法','Print covenant and appeals')}</button></section>
 <section id="appeal" class="hall-section"><h2>${appeal}</h2><p class="hall-blurb">${t('以下是拟议的内部办法和服务时限，供村民修改。由人工按具体行为判断，不按立场、点赞数或举报数判断。','These proposed procedures and service targets are open for discussion. People review conduct, independently of position, likes or report counts.')}</p>
 <div class="hall-levels">${levels.map(([name,text])=>step(tr(name),tr(text))).join('')}</div>
 <ol class="hall-review">
 <li><strong>${t('先审后发，处理要留理由。','Review before display.')}</strong> ${t('正式开放后，拟在2个工作日内初审。举报从留言旁“举报”进入。涉及隐私或安全风险优先处理。退回、隐藏或限言的，当事人可在“我的记录”看留言编号、具体依据、理由和期限。','Aim to review within two working days. Report a post using its report control. Prioritise safety and privacy. Decisions, rule references and durations appear in your records.')}</li>
 <li><strong>${t('可以申诉，限言时也可以。','Appeal even while restricted.')}</strong> ${t('建议收到通知后7日内从“我的记录”找到原留言，点“申诉”，写明不同意的地方和希望怎样纠正。超过7日仍可提出。无法登录、对核验有异议或涉及管理员，可向居民小组提交书面意见，要求回执并指定无利害关系的人接收。','Use My records to appeal, ideally within seven days. Later appeals remain possible. If locked out, disputing verification or reporting staff, request a receipt and independent handling through a written submission to the residents’ group.')}</li>
 <li><strong>${t('换人复核，结果可查。','An independent review.')}</strong> ${t('拟在2个工作日内确认收件，7个工作日内说明维持、改判或恢复的理由。复杂事项先告知进度和新期限。误判要撤销限制、恢复可安全展示的原文，必要时更正说明。若有利益冲突，请求更换复核人。','Aim to acknowledge within two working days and explain the result within seven. Give a new date for complex cases. Reverse errors, lift restrictions and restore safe text. Request a different reviewer if a conflict exists.')}</li>
 </ol>
 <p class="hall-note">${t('对宅基地资格、分配结果有异议，请走该项公示载明的渠道。议事厅管理员无权裁定资格，论坛申诉不替代法定救济。涉及管理员或小组自身的争议，也可向新市居委会、海头镇反映。','For a housing eligibility or allocation dispute, use the channel in the official notice. Moderators cannot decide eligibility. Forum appeals do not replace legal remedies. Concerns about staff may also be raised with Xinshi or Haitou.')}</p>
 ${live?`<p>${esc(live.contact)}</p>`:`<p class="hall-fine">${t('正式开放前，须公告具体收件人、联系方式、线下受理地点和回避替补安排。当前页面不受理举报或申诉。','Contacts, in-person arrangements and alternate reviewers must be named before launch. This draft cannot receive reports or appeals.')}</p>`}</section>
 <section id="privacy" class="hall-section"><h2>${t('实名核验与发言隐私','Identity and privacy')}</h2>
 <p>${t('拟先用短信确认本人能使用该手机号，再由核验人员对照名册或当面核对姓名。核验只确认议事身份，不认定宅基地资格。网上不收身份证照片、房产证或困难证明。','A text code checks control of a phone. An authorised verifier then checks the name against a roster or in person. This does not confer housing eligibility. No ID images, property records or hardship documents are requested here.')}</p>
 <p>${t('公开讨论每条单独征得署名同意。私下反映的姓名和原文仅本人和指定管理员可见，小组只收去掉身份线索的摘要。管理员不得擅自改为公开发言。若需要联系本人，须先另行征得同意。','Each public post requires consent to display your name. Only the author and designated administrators see the private original and name. The group gets a de-identified summary only. Staff may not publish it. Request separate permission before making contact.')}</p>
 <p>${t('公开发言可能被截屏，私下反映也可能因事情特殊让熟人猜出是谁。请只写处理所需的事实。若管理员本人涉事，请走独立的线下申诉渠道。','Screenshots and distinctive circumstances can reveal identity. Include only essential facts. Use an independent offline channel if the administrator is involved.')}</p>
 ${live?`<p>${esc(live.privacy)}</p><p>${esc(live.contact)}</p>`:`<p>${t('筹备版没有实名表单。正式开放前须公布运营主体、信息用途与保存期限、查阅更正和删除请求渠道。','No personal registration data is collected here. The operator, purposes, retention and rights channels must be identified before opening.')}</p>`}
 <div class="hall-rules">${laws.slice(4).map(([zh,en,url])=>`<a href="${url}" target="_blank" rel="noreferrer">${t(zh,en)} ${icon('out')}</a>`).join('')}</div></section>
 <section id="response" class="hall-section"><h2>${t('留言之后，小组怎样回应？','How should the group respond?')}</h2>
 <p>${t('建议同步收取纸质和口头意见。受托记录前征得同意，记完读回给本人确认。听取在外乡亲和不常上网的老人意见，不按网上发言多少判断全村意愿。','Collect paper and oral views alongside online comments. With permission, read assisted notes back to the speaker. Include residents away from home and people who seldom go online. Post counts do not measure consent.')}</p>
 <p>${t('建议议题结束后10个工作日内，按“各方主张、少数意见、核实结果、采纳与否及理由、下一步和负责人”发布不含个人信息的答复。仍待核实的列出下次更新时间，并在村里同步公示。','Within ten working days of closing, the group should report positions, minority views, verified facts, decisions with reasons, next steps and responsibility, without identifying residents. Set the next update and post the summary in the village too.')}</p>
 ${live?nav('member',t('返回村民区','Return to member area')):`<a href="#draft" data-pick="other" class="more">${t('对公约或其他村务有建议？写下意见','Draft a suggestion about the rules or another issue')} ${icon('arrow')}</a>`}</section></div>`
 return {body,title,lead,picture:'meeting'}
}
