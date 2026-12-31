import {items,terms,levels,laws} from './agenda.mjs'

export const hallName=['村民议事厅','Village forum']
const pilot='https://laoshi-resident-trial.safarifang.chatgpt.site/'
const first='other'
const examples={
  priority:['两户都符合条件。一户三代人挤住，一户的房子有安全隐患。你会怎么排？','Two families qualify. One shares a crowded home across three generations. The other home is unsafe.'],
  eligibility:['常年在外打工的人想回村住，怎么核实家里的住房情况才公平？','If a family wants to return after years of work away, how should we check its housing needs fairly?'],
  cost:['修路、通水要花钱。你希望先把哪些账算清楚，再谈谁来出钱？','Roads and water lines cost money. Which costs should we see before discussing who pays?'],
  rights:['建好房子以后，想出租、翻建或留给孩子，哪些手续要先问清楚？','Which procedures need explaining before a family rents out, rebuilds or passes on a home?'],
  benefit:['村里有闲置老屋，又有人没地方住。怎样让愿意拿出房子的人和需要住房的人都受益？','Some houses stand empty while others need a home. How could a voluntary arrangement work for both sides?'],
  fairness:['名单上少了一户，或者打分算错了。找谁核对，几天内应该有答复？','If a family is left off a list or gets the wrong score, who should check it and how soon should they reply?']
}

export function publicHall({t,tr,esc,base,link,icon,img}){
  const title=tr(hallName)
  const lead=t('让每个人都有声音，让村庄因参与而更有力量。','A voice for everyone. A stronger village through participation.')
  const other=t('其他村务','Other village matters')
  const choices=items.map(([id,category])=>`<option value="${id}"${id===first?' selected':''}>${esc(tr(category))}</option>`).join('')
  const questions=items.map(([id,,name,prompt,note])=>`<section class="hall-card" id="topic-${id}" data-issue="${id}">
    <h2>${esc(tr(name))}</h2><p>${esc(tr(examples[id]))}</p>
    <details><summary>${t('再想一想','More to consider')} ${icon('expand')}</summary><p>${esc(tr(prompt))}</p><p>${esc(tr(note))}</p></details>
  </section>`).join('')
  // Historical answers and receipts stay accessible in every draft mode.
  const entry=(path,cn,en)=>`<a class="he-pilot" href="${pilot}${path?'#'+path:''}" rel="noopener noreferrer" target="_blank"${['mine','archive'].includes(path)?'':` data-pilot="${path}"${path?' hidden':''}`}>${t(cn,en)} ${icon('out')}</a>`
  const info=(id,label,content)=>`<details class="he-info" id="${id}"><summary>${label} ${icon('expand')}</summary><div>${content}</div></details>`
  const list=rows=>`<dl>${rows.map(([name,text])=>`<dt>${esc(tr(name))}</dt><dd>${esc(tr(text))}</dd>`).join('')}</dl>`
  const route=(key,label,scope)=>`<button type="button" data-route="${key}" aria-controls="he-writer" aria-pressed="false">
    <span><strong>${label}</strong><small>${scope}</small></span>${icon('next')}</button>`
  const agora=`<section class="agora-hero" aria-labelledby="agora-title">
    <div class="agora-opening">
      <div>
        <p class="agora-kicker">${t('老市人的公共广场 · AGORA','A PUBLIC SQUARE · AGORA')}</p>
        <h1 id="agora-title">${t('老市议事厅','Laoshi Assembly')}</h1>
        <p class="agora-subtitle">${t('让每个人都有声音，<span>让村庄因参与而更有力量。</span>','A voice for everyone. <span>A stronger village through participation.</span>')}</p>
      </div>
      <figure class="agora-photo">${img('meeting','cover')}
        <figcaption>${t('老市村民围坐议事','Neighbours in discussion, Laoshi Village')}</figcaption>
      </figure>
    </div>
    <p>${t('一个村庄，不只是我们共同生活的地方，也是我们学习如何共同生活的地方。','A village is more than a place where we live. It is where we learn how to live together.')}</p>
    <p>${t('在这里，我们自由表达，平等讨论，认真倾听不同的声音；一起面对问题，一起作出决定，也一起承担责任。','Here we speak freely, meet as equals, listen across differences, face problems together, make decisions together, and share responsibility.')}</p>
    <p>${t('我们相信，每个人都有参与公共事务的能力。一个村庄真正的力量，不来自少数人的决定，而来自每一个人的参与、彼此尊重和共同协作。','We believe everyone has the capacity to take part in public life. A village draws its strength not from the decisions of a few, but from everyone’s participation, mutual respect and cooperation.')}</p>
    <p class="agora-conviction">${t('从老市开始，让自治成为生活，<span>让参与成为习惯。</span>','Let self-governance become part of everyday life. Let participation become a habit—starting in Laoshi.')}</p>
    <div class="agora-actions">
      <a class="agora-primary" href="${pilot}" target="_blank" rel="noopener noreferrer">${t('村民进入议事厅','Residents: enter the assembly')} ${icon('out')}</a>
      <a class="agora-secondary" href="#agora-values">${t('了解我们的约定','Our shared commitments')} ${icon('arrow')}</a>
    </div>
    <p class="agora-note">${t('用真实姓名和本人手机号登记。<span>经居民小组核实身份后即可进入。</span>','Register with your real name and verify your mainland Chinese mobile number. The residents’ group will verify your village membership before you can enter.')}</p>
  </section>
  <section class="agora-values" id="agora-values" aria-labelledby="agora-values-title">
    <h2 id="agora-values-title">${t('参与公共生活，从三件事开始。','Public life begins with three commitments.')}</h2>
    <div class="agora-values-grid">
      <div><span>01</span><h3>${t('敢于表达','Speak up')}</h3><p>${t('说说你看到了什么，怎么想的。只问一句“为什么”，也是参与。','Tell us what you see and what you think. Even asking “Why?” is a way to take part.')}</p></div>
      <div><span>02</span><h3>${t('尊重彼此','Respect one another')}</h3><p>${t('意见不同，先听对方说完。可以质疑一个人的主张，也要尊重这个人。','When you disagree, let the other person finish. Question their idea and respect their dignity.')}</p></div>
      <div><span>03</span><h3>${t('共同担当','Share responsibility')}</h3><p>${t('决定怎么做，也说清谁来办、何时有回音。到了约定的日子，一起看结果。','Agree on who will do what and when to report back. Come back together to see what changed.')}</p></div>
    </div>
  </section>`
  const body=`${agora}<section class="agora-enter" id="enter" aria-labelledby="agora-enter-title">
  <h2 id="agora-enter-title">${t('怎样参与','Take part')}</h2>
  <div class="agora-paths">
    <a href="${pilot}" target="_blank" rel="noopener noreferrer"><strong>${t('参与讨论与查看回音','Join discussions and follow responses')} ${icon('arrow')}</strong><p>${t('提意见、说诉求，可选村内实名讨论或私下反映。申请、举报只私下办理。进度和答复在「我的回音」查看。','Choose village discussion or private feedback for ideas and requests. Applications and reports stay private. Check My replies for updates.')}</p></a>
    <a href="#participation-guide"><strong>${t('阅读议事公约','Explore the ground rules')} ${icon('arrow')}</strong><p>${t('自由表达、相互尊重、程序公正，让不同意见都得到认真对待。','Freedom of expression, mutual respect, and a fair process for disagreement.')}</p></a>
  </div>
  <nav class="agora-shortcuts" aria-label="${t('村民快捷入口','Resident links')}">
    <a href="${pilot}#public" target="_blank" rel="noopener noreferrer">${t('实名公开讨论','Public discussion')}</a>
    <a href="${pilot}#private" target="_blank" rel="noopener noreferrer">${t('私下反映','Private feedback')}</a>
    <a href="${pilot}#mine" target="_blank" rel="noopener noreferrer">${t('我的回音','My replies')}</a>
    <a href="${pilot}#archive" target="_blank" rel="noopener noreferrer">${t('公共问答档案','Public Q&A archive')}</a>
  </nav>
</section>
<details class="agora-guide" id="participation-guide">
  <summary>${t('议事公约、登记说明和参考资料','Ground rules, registration and reference materials')} ${icon('expand')}</summary>
  <div class="he">
    <div class="he-top" hidden><h2>${t('参与其中','Take part')}</h2><span>${t('试用版','Pilot')}</span></div>
    <p class="he-status" hidden>${t('首次登记请用真实姓名和本人手机号。本页可写草稿，正式留言请登录议事厅。','Register with your name and mobile number. Draft here or sign in to submit a message.')}</p>
    <div class="he-main" hidden>
      <div id="topics">
        <div class="he-switch" hidden>
          <label for="issue">${t('我想谈','Topic')}</label>
          <select id="issue">${choices}<option value="other" selected>${other}</option></select>
          <button type="button" id="he-other">${other} ${icon('arrow')}</button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <p id="he-theme">${t('一起讨论村里的事','Village matters we can discuss together')}</p>
          ${questions}
          <section id="topic-other" data-issue="other"><h2>${t('村里还有什么事想说？','What else is on your mind?')}</h2><p>${t('哪件事让你不方便？希望小组先做什么？只提一个问题也可以。','What is making life difficult? What should the group do first? A question alone is welcome.')}</p></section>
        </div>
      </div>
      <section id="draft" aria-labelledby="he-route-title">
        <h2 id="he-route-title">${t('想说给谁听？','Who should hear this?')}</h2>
        <div class="he-routes" hidden>
          ${route('public',t('实名公开讨论','Village discussion'),t('审核通过的村民能看见姓名和原话','Your name and words are visible to verified villagers'))}
          ${route('private',t('私下反映给居民小组','Private feedback'),t('只有你和指定经办人能看见姓名和原话','Only you and the handler see your name and words'))}
        </div>
        <noscript>${t('请开启浏览器脚本使用草稿功能，或使用下方纸质意见单。','Enable JavaScript for drafts, or use the paper form below.')}</noscript>
        <div id="he-writer" hidden>
          <label for="opinion" id="he-recipient"></label>
          <p id="he-hint">${t('不填姓名、电话或别人家的私事。草稿不上传，也不会带到试用入口。离开本页就清空。','Omit names, phone numbers and private details. Drafts are never sent to the pilot. They clear when you leave this page.')}</p>
          <textarea id="opinion" rows="4" maxlength="1200" autocomplete="off" spellcheck="false" aria-describedby="he-hint" placeholder="${t('我觉得……因为……','I think … because …')}"></textarea>
          <div class="he-message"><span id="draft-status" role="status"></span><output id="count" for="opinion">0 / 1200</output></div>
          <div class="he-actions">
            <button id="copy-opinion" type="button">${t('复制草稿','Copy draft')}</button>
            <button id="save-opinion" type="button">${t('下载草稿','Download')}</button>
            <button id="clear-opinion" type="button">${t('清空全部草稿','Clear all drafts')}</button>
          </div>
        </div>
        <div class="he-trial">${entry('','村民手机注册与登录','Resident sign-in and registration')}${entry('public','进入实名公开讨论','Open village discussion')}${entry('private','进入私下反映','Open private feedback')}${entry('mine','我的回音','My replies')}${entry('archive','公共问答档案','Village Q&A archive')}</div>
      </section>
    </div>
    <div class="he-help">
      ${info('response',t('我的回音 · 小组怎么回复？','My records · How will the group respond?'),`
        <p>${t('登录后点「提意见」「说诉求」「提申请」或「我要举报」。也可以点「选议题」参与讨论。在“我的回音”看正式留言的进度、答复或退回理由。私下反映的答复只回给本人。这里的草稿没有提交，不会出现在记录里。','Sign in to share an idea, make a request, submit an application or report a concern. You can also join an ongoing discussion. Check My records for updates, replies or reasons for a return. Only the sender receives a private reply. Local drafts are not submitted and will not appear there.')}</p>
        <p>${t('建议议题结束后 10 个工作日内，小组公布不同意见，包括少数人的意见。哪些采纳了？哪些没采纳，为什么？还要核实的事，由谁跟进，哪天再回话？只说事情，不透露谁家反映了什么。','Within ten working days of closing a topic, the group should summarise views, including minority opinions, what was adopted or declined and why. For unresolved matters, name a responsible role and the next update date. Do not identify households.')}</p>`)}
      ${info('privacy',t('怎么注册？谁能看见我的话？','How do I register? Who can read my words?'),`
        <p>${t('试点使用境外托管。请先了解姓名、手机号和留言在境外处理和存储的安排，单独同意后再登记。点「手机注册 / 登录」，填真实姓名和本人大陆手机号，输入短信验证码。居民小组核实村民身份后，页面会自动进入议事厅。离开后可以用同一姓名和手机号登录，阅读村内留言、发表意见和查看回复。','The pilot is hosted outside mainland China. Review and separately consent to overseas processing and storage of your name, mobile number and messages before registering. Use your real name and mainland Chinese mobile number. Enter the text code. Once the residents’ group verifies your membership, the waiting page opens the forum automatically. If you leave, return and sign in with the same name and number.')}</p>
        <p>${t('注册提醒邮件只含随机申请编号和登录审核入口，不含姓名、联系方式或留言。审核人在登录后核对资料。网站不收身份证照片、宅基地证件或家庭证明。','Email alerts contain only a random application number and a review link requiring sign-in. They omit names, contact details and comments. Do not send ID photos, property documents or family records.')}</p>
        <p>${t('意见和诉求可自行选择范围。实名公开讨论要再确认署名，初审通过后仅向已核验村民显示姓名和原话。手机号不公开。别人仍可能截图。','Choose who sees each suggestion or request. Separately confirm your signature for each village discussion post. After review, only verified villagers see the name and words, never the phone number. Screenshots remain possible.')}</p>
        <p>${t('本轮登记及一般意见从申请起保留 30 天。本人可另行同意将署名提问、小组答复和进展永久保存到村内公共问答档案，登记到期后仍可查。仅限已核验村民查阅，可撤回归档。','Registration and ordinary messages are kept for 30 days from registration. You may separately opt in to keeping your signed question, reply and updates indefinitely for verified residents. You may later withdraw this permission.')}</p>
        <p>${t('申请和举报只私下办理。私下反映也需实名，只有你和指定经办人能看到你的姓名、原话和答复。若事情涉及经办人本人，请直接联系居民小组，由其他人员线下办理。需正式手续的申请按通知另办。','Applications and reports stay private. Only you and the designated reviewer can see your name, private message and reply. If the matter involves the reviewer, contact the residents’ group directly so someone else can handle it offline. Formal applications may require additional steps.')}</p>`)}
      ${info('covenant',t('发言公约 · 不同意见也要留下','Discussion rules · Protect disagreement'),`
        <p>${t('公约草案。可以质疑干部和账目，不能骂人、曝光隐私、威胁或报复。说清哪件事有问题，只提问也可以。','Draft rules. Question officials and accounts. No insults, exposure of private information, threats or retaliation. Say what concerns you. A question alone is enough.')}</p>
        <details><summary>${t('读完整的八条约定','Read all eight commitments')} ${icon('expand')}</summary>${list(terms)}</details>
        <button type="button" data-print hidden>${t('打印公约与申诉办法','Print rules and appeals')}</button>`)}
      ${info('appeal',t('违规怎么处理？不服怎么办？','How do decisions and appeals work?'),`
        <p>${t('以下是建议办法。初审拟在 2 个工作日内完成。处理看行为，不看立场或举报次数。发现违规，可选“其他村务”私下告知经办人，说明是哪一条。退回、隐藏或限言都要说明哪句话、违反哪条、理由和期限。','Proposed process. Aim to review within two working days. Judge behaviour, not opinions or report counts. To report a post, identify it in a private message under Other village matters. Explain the passage, rule, reasons and duration for any restriction or return.')}</p>
        ${list(levels)}
        <p>${t('对退回、隐藏有异议？在“我的回音”找到原留言，点“对这条处理提出申诉”。试用期内每条可申诉一次，由另一人线下复核，再由管理员记录结果。建议 7 天内提出，逾期或限言中也可申诉。拟在 2 个工作日内确认收件，7 个工作日内说明复核结果，延期先说明理由与新日期。误判要纠正。','For a returned or hidden post, choose Appeal in My records. Each allows one appeal during the pilot. Another person reviews it offline and the administrator records the outcome. Explain why you disagree, ideally within seven days. Late appeals and appeals during a restriction are allowed. Aim to acknowledge within two working days and explain the outcome within seven. Explain any delay and give a new date. Correct mistakes.')}</p>
        <p>${t('原处理人、被投诉人和有利害关系的人要回避。无法登录或没有合适的复核人，可向新市居委会或海头镇书面反映，要求回执。宅基地资格或分配异议另按正式公示渠道办理。','The original decision maker, anyone complained about and anyone with a conflict must step aside. If you cannot sign in or no independent reviewer is available, write to Xinshi Residents’ Committee or Haitou Town and request a receipt. Use the official notice procedure for housing decisions.')}</p>`)}
      ${info('offline',t('不会上网，能当面说吗？','Can I speak in person?'),`
        <p>${t('可以向居民小组当面反映，也可以先用纸写。请人代记时，先征得本人同意，再读给本人听，确认意思没有变。交单前向小组确认收件人和地点。','Speak to the residents’ group or write your view on paper. Anyone helping should ask permission, read the note back and confirm its meaning. Check the recipient and location with the group first.')}</p>
        <a class="he-link" href="${base}pdf/council-guide.pdf">${icon('file')} ${t('旧版线下手册 · 第 4 页为纸质意见单','Earlier handbook in Chinese · Paper form on page 4')}</a>
        <p>${t('仅供纸质议事使用。第 5 页的旧版线上转交流程已更新，网上留言请看本页隐私说明。','For paper discussions only. The online procedure on page 5 is outdated. See the privacy section here.')}</p>`)}
      ${info('background',t('宅基地讨论说明与参考资料','Homestead discussion and references'),`
        <p>${t('这里讨论规则，不办理宅基地申请，不是表决。议事厅核验不决定申请资格。没留言不算同意，也不算放弃。具体名额、费用、使用和处置条件，请居民小组向海头镇核实后另行公示。','This is a discussion, not an application or vote. Forum membership does not determine eligibility. Silence means neither consent nor waiver. Ask the residents’ group to check availability, charges and conditions with Haitou and publish the confirmed details.')}</p>
        ${laws.map(([cn,en,url])=>`<a class="he-link" target="_blank" rel="noreferrer" href="${esc(url)}">${t(cn,en)} ${icon('out')}</a>`).join('')}`)}
    </div>
  </div></details>`
  return {title,lead,picture:'meeting',body}
}
