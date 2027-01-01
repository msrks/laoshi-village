# 老市村 · Laoshi Village

这是 laoshivillage.org 的双语静态站。旧版 Next.js 项目和原始材料留在仓库根目录。新版不依赖旧版服务器、数据库或运行时抓取。

## 本地构建

在仓库根目录使用 Node.js 22 或更高版本，无需安装 npm 依赖。

```sh
node village/build.mjs
node village/test.mjs
python3 -m http.server --directory village/dist 8000
```

访问 http://localhost:8000/ 可预览静态内容。`village/dist` 由构建脚本重新生成，请勿直接编辑。正式站需要下文的 Cloudflare 发布包，静态目录不含议事厅登记和访客留言接口。

## 内容维护

* 社区花园的分享短址为 `/garden`，内容仍在 `/cn/community-garden/`。第一次踏勘在 `field-notes.mjs`，姐妹花园纪要和联络入口在 `engage.mjs`。首页近况和社区公告共用 `updates`，更新后重新构建发布。本站没有自动抓取微信公众号。
* 项目简报用事情发生的日期，在 `engage.mjs` 的 `updates` 记录站内页名、段落标识、中英文标题和简讯。公众号文章先写入对应的 MDX 文件。已有站内延伸阅读时，在 `updates` 增加 `fromNotice(文件名不含扩展名, 站内页名, 锚点或空字符串, 英文标题, 英文摘编)`，把站内阅读和微信原文放在同一条。
* 书单、接收人和开放日期确认后，同时检查花园页、项目支持和联系页的说明。未对外公布的私人联系方式不写入仓库。

* 自然学校下的老市盐田沿用 `/cn/salt-conservation-center/`，由 `salt-fields.mjs` 和 `salt-fields.css` 渲染。五张工艺图使用 `images/pans-*.webp` 原件。154 亩盐田地的历史材料和吴冬莲口述仍在 `/cn/salt-154/`。
* 2020 年珠碧江入海口调查按高潮及低潮各 13 组汇总，第二类数值只供对照。更新时核对采样日期、具体进水口、单位与报告用途。2023 年海盐送检结果仅限那一份样品。公开目录只保留整理后的文字和出处。

* `festival.mjs` 为三届酸豆节建立独立页面，`festival.css` 控制图文显示。2023、2024 年按当时邀请函的活动安排整理，2025 年按居民小组现场回顾整理，发布日期与举办时间分开。海报和现场照片按年份保留在 `images/festival-2*.webp`。补充时保留来源、署名和已有链接。

* 支持项目名称、项目说明和咨询文字在 `support.mjs` 统一维护。首页、导航和项目页共用同一份清单，`support.css` 在构建时并入主样式。常用地址为 `/cn/donate/#garden`、`#ecology` 和 `#reading`。

* 自然学校下的平民书馆沿用 `/cn/library/`。老市往事保留书馆的原话及入口、县志两页和封面。社区花园计划、自然观察折页、县志与访谈摘编由 `field-notes.mjs` 渲染。仅将可以公开的文件放入 `field/`。不要上传整份访谈笔记。
* 五本折页完整 PDF 与封面、内页在 `field/`，手机上可直接左右滑动。原版的地图是往届节庆记录。
* 公开议事页使用 `council/entry.mjs`、`entry.css`、`entry.js`，草稿只留在当前页面内存中。村民从中英文介绍页进入官网的 `/yishi/`。对外介绍和办理说明统一使用岗位称呼，保留涉及经办人本人时的线下复核渠道。


* `navigation.mjs` 的同一份栏目清单用于桌面、手机导航和首页正文。`directory.mjs` 排版首页。
* 社区组织架构和财务公示分别对应 `/cn/organization/` 和 `/cn/finance/`。在 `community.mjs` 维护当前成员、分工与村民代表，同时更新名单测试。保留 `village-voices.mjs` 中原公告的历史署名和日期。旧的 `about/#organization`、`about/#finance` 书签可继续使用。
* 自然学校原版图文由 `school-page.mjs` 和同名样式生成。活动列表、原始课表和日期筛选由 `activity-list.mjs`、`activity-list.css` 和 `activity-list.js` 维护。

* 中文首页题字“海头老市”和全站标志“珠碧江”来自村里先生的手书。专用字库 `laoshi-ink.woff` 仅含这七个汉字，保留原作字形和行内间距。仅用于这两处题字，其他文字仍使用常规字体。浏览器标签图标 `mark.svg` 采用同一组“珠碧江”字形。
* 专题、图片说明与活动分别在 `topics.mjs`、`photos.mjs` 和 `archive.mjs` 中，双语数组先中文再英文。长文保留其写作语言。
* 公告保存在 `content/announcements/*.mdx`。每篇原文只登记一次，按原刊日期命名为 `yymmdd.mdx`。同日多篇依次加 `-2`、`-3`，例如 `260417.mdx`、`260417-2.mdx`、`260417-3.mdx`。核对完整链接，尤其注意同日多篇，以及印存稿可能采用的不同时区。
* 补题时在同一份文件的两行 `---` 之间保留 `date` 和 `url`，添入 `title`（标题）、`description`（一两句话的摘编）和可选的 `author`（原文署名）。每项一行，文字可用 JSON 双引号。可参考 `250624.mdx`。没有配套专题也可以只编辑 MDX。重新构建后，有标题的文章会自动移到前面的阅读区，未核题的原文按年列在下面。两个区域各自按原刊日期倒序排列，年份按钮同时筛选两处。
* 2024 年 1 月 23 日的题名和摘编来自同日旧站财务公示。两届酸豆节、2024 年 12 月 2 至 4 日的盐田资料依据居民小组同日期印存稿，12 月 2 日仅取破折号前的主标题。三篇 2026 年文章由居民小组提供的记录核对。一般介绍不转录投诉材料中的个人信息或未裁定的指控。
* 自然学校的当期招募与往期活动分开管理。冬令营在带球前行网站登记，将 `activity-list.mjs` 中的 `winterCamp.open` 改为 `false` 并重新发布，可同时撤下首页、自然学校介绍页和活动页的招募入口。更新招募、联系方式、车次、收费或二维码前先与当期负责人核实。文章中的历史信息与现在的接待安排分开管理。
* 照片源自仓库 `public`。如替换照片，在当前子目录单独安装 sharp 后运行 `node prepare.cjs`，审核并提交生成的 `images` 和 `sizes.json`。常规文字更新无需此步骤。
* 编辑完成后重新构建和运行检查。测试覆盖站内页面可达性、语言切换链接、站点地图、图片、影音、PDF 和旧地址。微信和地图等外部服务需另行抽查。

## 老市议事厅

* 村民分享地址为 https://laoshivillage.org/yishi/ 。可附 `#public`、`#private`、`#mine`、`#archive` 选择功能。网址中不放姓名、手机号、验证码、登记号或意见内容。旧的静态副本通过 `legacy.mjs` 指向官网。
* 登记页和核验后的页面在 `residents/`，只向本站的 `/yishi/api/` 请求数据。`residents/web.mjs` 只调用既有议事服务的限定村民接口。登记、手机核验、审批、留言与问答仍由原服务处理。经办工作台单独使用，勿将其路由、密钥或村民资料加入官网发布包。
* 修改时同步核对服务端支持的操作、授权版本和隐私说明。运行 `node village/residents/test.mjs` 离线检查。预览域名只能查看匿名登记状态，不能发短信、发言或读取村民资料。生产发布后从两个首页进入，检查手机登记、折叠说明、四个快捷入口和未登录时的身份核验提示。操作真实登记或留言会触发短信或邮件，请用模拟服务做自动化测试。

## 访客留言与公开答复

* 首页和“联系我们”共用 `contact.mjs`、`contact.js`、`contact.css`。对接入口通过 `data-inquiry` 或 `?inquiry=study#contact` 预选主题。留言与村民议事厅相互独立。
* 运行 `python3 village/package.py` 会构建网站、离线测试并把 `mail-worker.mjs` 作为 `_worker.js` 加进 Cloudflare 发布包。`/api/contact` 和 `/api/visitor-qa` 交给它。生产环境用 `LAOSHI_PUBLIC_FORM` 指定 FormSubmit 提供的公开表单标识。网页查询标识后直接向 FormSubmit 提交，网站的访客问答库不接收称呼、手机或邮箱字段。不要把激活链接、私人邮箱或 API 密钥当成公开标识。未配置时保留微信联系。旧的 `LAOSHI_INBOX` 不会自动用作公开标识。
* 默认私下联系。访客另行勾选并确认公开后，`/api/visitor-qa` 将主题、正文、授权版本、空蜜罐字段和随机请求号送到独立的访客问答表。管理台的“网站访客留言”可核对原文、答复后发布或撤下。经办人须检查正文和答复是否含有隐私。待审申请 30 天后过期，已发布的问答保留至撤下。联系邮件包含回执，邮件服务异常不影响已经入库的公开申请。
* 问答区仅在有已发布内容时显示，逐条翻阅，支持暂停和减少动态效果。村内档案不通过这个接口提供。先部署议事厅中的访客问答接口，确认它返回正确的 JSON，再部署官网。
* 更新 Cloudflare 时使用完整发布包。仅上传 `dist` 会漏掉发信接口。`gh-pages` 保持静态，访客可以点官网链接前往主站留言。更换转发服务须同时更新隐私说明。收件人变化时先验证邮箱归属并测试投递。
* 运行 `node village/mail-test.mjs` 仅使用虚构信息和模拟邮件服务，不对外发信。生产部署后核对线上表单状态与收件结果。不要把访客信息写进测试、版本记录或日志。

## 发布与域名

`main` 中的 `village/` 是新版源代码，`gh-pages` 存放构建后的发布文件。主分支的 Vercel 配置运行新版构建与测试。发布分支不自动从主分支同步，修改源码后须重新构建并发布。保留 `.nojekyll`、`_headers` 和 `_redirects`。不要将仓库根目录、旧项目配置或原始活动资料直接上传至托管服务。

生产站点为 [laoshivillage.org](https://laoshivillage.org/)，托管于 Cloudflare Pages 的 `laoshivillage` 项目。根域名与 `www` 均已绑定，后者通过 `_redirects` 保留路径并转到主域名。旧站 Vercel 项目仅作整站跳转，规则由根目录的 `vercel.json` 管理。保留旧项目和域名绑定才能让老书签继续工作。不要将新域名绑定到旧 Vercel 项目，以免产生循环。

### 发布一次网站更新

1. 在仓库根目录运行 `python3 village/package.py`。程序会重建、测试并打包。
2. 登录 Cloudflare，在 Workers & Pages 选择已有的 `laoshivillage` 项目，点击 Create deployment。用 **file** 上传 `village/laoshivillage-cloudflare.zip`，等面板完成解压，并核对上传数量与打包脚本报告的文件数一致。也可解压到空文件夹，用 **folder** 选择包含 `index.html`、`_headers`、`_redirects`、`_worker.js`、`_routes.json` 和 `cn/` 的目录。如有失败文件，请先处理。先在 Preview 检查议事厅、首页、下拉菜单、自然学校、三个参与入口和口述录音，再用同一发布包部署到 Production。日常更新不必改 DNS。
3. 检查首页、英文版、公告、自然学校、音视频与资料下载。确认 `www` 和旧域名下的原有地址指向新站对应页面。
4. 生产站使用 Direct Upload。仅向 GitHub 推送源码不会更新 Cloudflare。GitHub Pages 另用 `gh-pages` 分支保留发布副本，发布该副本前要在标准构建与测试之后运行 `node village/legacy.mjs` 以携带旧域名专用设置，更新前核对该分支的 HEAD，保留版本历史以便回滚。

若发布有误，在 Pages 的 Deployments 中选择上一次成功部署并回滚。若新域名临时停用，应同时撤回 Vercel 对旧域名的跳转以维持访问。

## 老市公仆志与盐田专题

- `service/render.mjs` 定义专栏入口、历届目录、任期大事记和盐田专题的版式。各届采用独立网址，新增一届时保留旧记录的路径和日期。
- `service/term-2017.mjs` 存放十节中英对照内容，页码指2017至2025年展板。任期截止到2026年5月。2026年1月的《谭村长手记》是组长任内自述，个人反思与设想单列。涉及人数、种数和金额的不同来源分别标注。缺少财务实收凭证时，分别表述合同、判决、实收。
- `service/salt.mjs` 中的来源序号与内部 YT-01 至 YT-07 对应。新材料在末尾追加，保留已有编号与锚点。事件末尾的数字指向目录序号，后接可选的页码。补记时区分来信、当事人陈述、复议决定和村方公布日期。
- `service/salt-154.pdf` 是四页公开选读本。公开仓库只收适于公开的材料。原件、含个人资料的扫描件、授权记录和内部台账分开保管，勿放入 public、images、dist 或 Git 历史。
- `service/photographs.mjs` 保存展板照片的来源页、尺寸与中英文替代文字。照片说明不能把盐工的劳作照当作涉案地块的界址证据。

### 吴冬莲口述史

`/cn/salt-154/wu-donglian/` 是独立收听页，`/cn/salt-154/#oral-history` 是村史中的同一口述。英文入口位于相同的 /en/ 路径。姓名按提供者最终确认的“吴冬莲”发布。1999年8月20日是事件日期，录音和照片的采集日期未核定。

`service/voices.mjs` 统一呈现题名、人物介绍、档号及播放器。目录 YT-08 与 YT-09 依次存录音和照片。网站 M4A 使用完整原 AAC 音轨，去除设备标识并将索引移至文件头。MP3 仅供兼容播放。WebP 照片为收到的完整图像。原始 M4A 与 WebP 在另行保存的内部档案 V1.1 中。发布前运行 `node village/test.mjs` 核验三个公开文件的 SHA-256。保留以上路径及既有档号，以便旧链接长期可用。

## 首页伙伴致谢

首页在“支持我们”之前呈现 `#partners`。中英名单、身份及合作记录见 `partners.mjs`，样式见 `partners.css`。个人学历按人物身份列示。书院和老师的名字一起列出。村里第一、二届酸豆节邀请函、履职手记、自然观察折页及社区花园踏勘记录可供核对。原标志保存在 `images/partner-*`，页面不依赖第三方图片加载。

| 标志 | 图源 |
| --- | --- |
| 海口畓榃湿地研究所 | [湿地教育中心行动计划成员名录](https://cwc.mcf.org.cn/about/group-detail/i-126.html) |
| 海南智渔 | [机构官网](https://www.chinablue.org.cn/about) |
| 蓝丝带 | [协会官网](https://www.broc.org.cn/index.php?id=823) |
| 青岛市海洋生态研究会 | [研究会报告封面](https://www.qmcs.org.cn/uploads/pdf/20240402/f8a432ee5b49b38597adb352b6d39d32.pdf) |
| 蓝色先锋 | [银泰集团项目图版](https://www.china-yintai.com/zh-CN/news/detail/769)，页面只显示右侧项目标志 |
| 深圳华森设计院 | [广州大学就业网华森企业资料](https://jy.gzhu.edu.cn/web/index/company-info?id=60480) |
| 海南外经律师事务所 | [律所网站](https://waijinglaw.cn/index/cms/lawyershow/id/6) |
| 小行星万事屋 | [海南新浪潮影展合作伙伴署名](https://k.sina.com.cn/article_6508626106_183f1c0ba01901u6d8.html) |
| 松鼠学堂 | [《中国海洋环保组织名录》2018 年版，第 69 页](https://ypkj.oss-cn-hangzhou.aliyuncs.com/community/2022-02-21/135263ab112d4f5d9dc1950047edee3f/.pdf_20220221165545480.pdf#page=96) |

### 通过已授权的 Cloudflare Pages 直接部署

生产分支是 `main`。使用官方 Wrangler 时，先用 `python3 village/package.py` 测试构建，并将生成的 Cloudflare 压缩包解压至独立空目录。先部署到 `village-review` 预览分支进行核对，再将同一目录部署至项目 `laoshivillage` 的生产分支。生产网站不依赖 GitHub Pages。请勿将部署凭证、日志或工具目录放进网站。

### 留言与站内搜索设置

* 留言可选邮箱或手机号。手机号码用 phone 字段发送，邮箱用 email 字段发送。两种方式都由网站联系邮箱收件，网站不自动发短信。请用模拟服务测试表单，避免把测试人员的联系方式发给第三方。
* 搜索摘要和栏目层级在 `seo.mjs` 中维护。新增页面时核对中英文栏目、主要图片和正文。网页正文不依赖搜索摘要。运行 `python3 village/package.py` 会检查各页的规范网址、语言版本、结构化数据和站内链接。
* 正式站规范域名为 https://laoshivillage.org/ 。站点地图位于 /sitemap.xml ，中文公开网页清单位于 /chinese-pages.txt 。验证 Google 和百度站点后可分别提交。IndexNow 的根目录文本文件是公开的站点证明。正式发布后只通知新增、改动或删除的公开网址，预览站不提交。
* Cloudflare Pages 的 Web Analytics 由项目管理员在后台启用。网页策略允许加载指定的统计脚本。代码不自行加入追踪器。
