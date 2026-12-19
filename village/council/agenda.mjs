// These are proposals, not an allocation notice or a list of applicants.
export const items=[
 ['eligibility',['申请资格','Eligibility'],['哪些家庭可以申请？','Which households may apply?'],
 ['要核对集体成员身份、分户情况和已有住房、宅基地，哪些证明能由小组统一核实？长期在外、婚迁、离婚、丧偶或返乡家庭，怎样避免漏登和重复登记？','Which records can be checked collectively? How can the village avoid missing or double-counting families living away, returning, forming separate households or experiencing a change in marital status?'],
 ['先请海头镇说明“一户一宅”的具体认定、办理主体和补正办法。不能只看谁常住、谁先留言或谁和谁熟。','Ask Haitou to clarify household definitions, the responsible body and how to correct incomplete records. Presence online or familiarity with officials cannot decide eligibility.']],
 ['priority',['居住困难','Housing need'],['符合条件的家庭多，先帮谁？','Whose housing needs come first?'],
 ['假设两户都符合条件，一户几代人挤住，一户住房有安全隐患。怎样比较轻重缓急？无房、危房、拥挤、无障碍需求，分别由谁核实？同等条件下用轮候还是公开抽签？','Imagine two eligible households. One shares crowded quarters across three generations, the other lives in unsafe housing. Who should check need and accessibility? If the need is equal, should households wait in turn or draw lots?'],
 ['请提出能复查的排序办法，也替没有分到的家庭想一想。等候多久复核一次？急需安置的家庭如何过渡？','Suggest a reviewable order, a schedule for reconsidering households still waiting, and interim options for those in immediate need.']],
 ['cost',['价格与费用','Costs'],['哪些钱可以收，谁来负担？','Which charges are allowed, and who pays?'],
 ['先分清宅基地“地价”和通路、供排水、平整场地等工程成本。每项费用的依据、工程量、补助、预算和决算由谁公开？若依法确需分担，按户还是按受益程度？困难家庭怎么办？','Distinguish a supposed land price from the costs of access roads, drainage and site preparation. Who discloses the legal basis, subsidies, estimates and final bills? If cost sharing is authorised, how should hardship be addressed?'],
 ['海南条例第59条提到的有偿使用有特定条件，不能直接拿来为本批新分配定价。先核实依据，再谈分担，不按出价高低排队。','Article 59 of the Hainan rules addresses a specific existing use. It does not set a price for this allocation. Verify authority for any charge first. Do not rank households by bid.']],
 ['rights',['房屋和土地','Rights and limits'],['建房以后，哪些事能自己做主？','What can a household decide after building?'],
 ['土地集体所有、宅基地使用权和房屋所有权需要分开说明。建房、翻建、出租房屋、继承房屋、依法转让、自愿退出，分别要问清哪些条件和手续？对家庭日后再次申请有什么影响？','Distinguish collective ownership of land, the right to use a homestead and ownership of the house. What approvals and future eligibility consequences apply to building, renting, inheritance, transfer or voluntary exit?'],
 ['请把“希望怎样办”和“现行规定允许怎样办”分列出来，交主管部门逐项核实。村内约定不能自行创设自由买卖宅基地的权利。','List desired changes separately from current rules for the authorities to verify. A village agreement cannot create unrestricted sales rights.']],
 ['benefit',['投入与收益','Investment and returns'],['怎样少闲置，让投入真正受益？','How can investment reduce vacancy and improve lives?'],
 ['先利用闲置老屋，还是新建配套？在保障自住、尊重自愿的前提下，合法出租或合作利用闲置房屋时，谁出维修费、谁承担空置风险、收益如何对账？','Should existing homes be reused before infrastructure is expanded? Where voluntary use or rental is lawful and housing is secure, who pays for repairs, bears vacancy risk and accounts for income?'],
 ['一年后可以一起看多少户改善了居住、空置多久、每户负担、集体净收益和维护成本。你觉得哪一项最重要？','A year later, compare households rehoused, vacancy, household costs, collective net returns and maintenance. Which measure matters most?']],
 ['fairness',['公示与纠错','Oversight'],['谁来审核，排错了怎么办？','Who reviews decisions and corrects mistakes?'],
 ['审核人或近亲属申请时谁来回避和替补？哪些规则、名额、分配过程和结果要在规定范围内公示？住在外地、不会上网的乡亲怎样收到通知、补交材料和提出异议？','Who steps aside when a reviewer or relative applies? Which rules, procedures and outcomes must be disclosed, and to whom? How can people without internet access or living away seek corrections?'],
 ['建议保留书面回执、复核理由和更正记录。把申请材料交给指定经办人，不要在留言里公开谁家困难、门牌号或证件。','Keep receipts, reasons for review and corrections. Give application documents only to the designated handler. Do not post names, addresses or family circumstances.']]
]
export const seedTopics=items.map(([id,,title,question,note])=>({id,title:title[0],body:question[0]+'\n'+note[0]}))
export const terms=[
 [['反对意见也要留下','Protect dissent'],['我可以质疑方案、账目、干部履职和程序，可以反对多数意见、要求公开依据，也可以只提问题。没有替代方案、语气直接、被多人举报，都不能单独成为删帖理由。','I may question proposals, accounts, officials and procedures. Disagreement, direct language, a question without a solution or multiple reports alone do not justify removal.']],
 [['就事论事','Respect people'],['我可以说“这条标准让在外务工的人吃亏，请说明依据”。我不辱骂、歧视、诅咒、羞辱他人或牵连家人，不用出身、性别、婚姻或贫富给人贴标签。','I may say a rule disadvantages people working away and ask why. I will not insult, degrade, discriminate, attack relatives or label people by background, gender, marriage or wealth.']],
 [['保护每一户的隐私','Protect privacy'],['我不公开自己或他人的手机号、证件、门牌、家庭病情、财产明细、未成年人资料或私聊截图。不把能认出个人的留言转到群里围观。必要材料交给有权接收的人。','I will keep contact details, IDs, addresses, health, assets, children’s information and private conversations out of posts. I will not share identifiable posts for public shaming.']],
 [['分清事实和推测','Be honest about evidence'],['我会说明哪些是亲历，哪些是听说或推测。发现错误愿意更正。不冒名、不故意捏造事实、不伪造材料。尚未查实的善意质疑和依法举报应受保护。','I distinguish what I saw, heard and inferred. I correct errors and do not impersonate others, fabricate claims or forge evidence. Good-faith questions and lawful reporting are protected.']],
 [['不威胁，不报复','No intimidation or retaliation'],['我不威胁人身安全、不组织围攻、不煽动伤害。管理人员同样遵守。不能因谁反对、举报或申诉，就刁难其办事或影响其申请。','I will not threaten, incite harm or organise harassment. Moderators follow the same rules. Objections, reports and appeals must not lead to retaliation or affect access to services.']],
 [['给别人留出说话的位置','Make room for others'],['我不刷屏、不发广告、不借多个账号制造声势。与当前议题无关的意见可以转到“其他意见”，不得借离题压下有价值的批评。','I avoid flooding, advertising and multiple accounts. Unrelated points can move to general feedback. Relevance cannot be used to silence criticism.']],
 [['处理只针对具体行为','Require reasons and proportionate action'],['我接受下方分级办法。管理员要说明哪句话、哪条约定、怎样改、限制多久、谁能复核。不得暗改原意、公开羞辱或把线上处分带到宅基地办理中。','I accept the steps below. Moderators must identify the passage, rule, remedy, duration and review route. No silent edits, public shaming or housing penalties.']],
 [['谁处理，谁回避','Review independently'],['我可以举报留言，也可以对自己的处理结果申诉。原处理人、被投诉人和有利害关系的人不得参加复核。规则改变要公布版本和理由，请村民重新确认。','I may report a post or appeal a decision. The original decision maker, subject of a complaint and anyone with a conflict must step aside. Changes need reasons, a version and renewed acceptance.']]
]
export const levels=[
 [['观点尖锐、证据还不全','Sharp criticism or incomplete evidence'],['正常展示。请当事人补充或说明，在核实前标明有待查证。管理员不替任何一方裁定事实。','Keep the view visible. Ask for context or a correction and distinguish unresolved questions. Moderators do not decide the underlying dispute.']],
 [['首次失言、偏题、重复','First lapse, repetition or off-topic post'],['先提醒。确需修改时退回并指出具体片段，可保留观点、改写后重发。重复内容可请合并，不因一次失言禁言。','Remind first. If necessary, return the specific passage for revision and allow resubmission. Combine duplicates. No suspension for a first minor lapse.']],
 [['辱骂、泄露隐私或持续骚扰','Abuse, disclosure or repeated harassment'],['先隐藏有害内容，保留必要记录。提醒后仍重复攻击或骚扰，可暂停公开发言24小时。不得连带删除其他合规留言。','Hide harmful material and retain the necessary record. Repeated abuse after a warning may lead to a 24-hour posting restriction. Preserve unrelated lawful posts.']],
 [['明确威胁、恶意曝光或组织围攻','Threats, deliberate exposure or coordinated abuse'],['立即止损、保存必要证据，视风险暂停公开发言，最长7天，期满自动解除。涉及紧迫危险请直接报警，涉嫌违法的依法移交。不设自动永久封号。','Contain the harm and preserve necessary evidence. A restriction of up to seven days expires automatically. Seek emergency help for immediate danger. No automatic permanent bans.']]
]
export const laws=[
 ['《土地管理法》第六十二条','Land Administration Law, art. 62','https://fgs.moa.gov.cn/flfg/202007/t20200716_6348746.htm'],
 ['《土地管理法实施条例》第三十三至三十六条','Implementing regulations, arts. 33–36','https://www.mee.gov.cn/zcwj/gwywj/202107/t20210730_852178.shtml'],
 ['《海南自由贸易港土地管理条例》第五十九条','Hainan land regulations, art. 59','https://zgj.sanya.gov.cn/zgjsite/bmwjxx/202402/deea65f4adce4385be13635001038e12.shtml'],
 ['《农村集体经济组织法》第二十六至二十八条、第五十六条','Rural Collective Economic Organisations Law, arts. 26–28, 56','https://fgs.moa.gov.cn/flfg/202409/t20240911_6462349.htm'],
 ['《互联网跟帖评论服务管理规定》','Online comment rules','https://www.cac.gov.cn/2022-11/16/c_1670253725725039.htm'],
 ['《个人信息保护法》','Personal Information Protection Law','https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm']
]
