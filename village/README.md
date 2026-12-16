# 老市村 · Laoshi Village

这是 laoshivillage.org 的双语静态站。旧版 Next.js 项目和原始材料留在仓库根目录。新版不依赖旧版服务器、数据库或运行时抓取。

## 本地构建

在仓库根目录使用 Node.js 22 或更高版本，无需安装 npm 依赖。

```sh
node village/build.mjs
node village/test.mjs
python3 -m http.server --directory village/dist 8000
```

访问 http://localhost:8000/ 。只发布 `village/dist` 内的文件。该目录由构建脚本重新生成，请勿直接编辑。

## 内容维护

* 中文首页题字“海头老市”和全站标志“珠碧江”来自村里先生的手书。专用字库 `laoshi-ink.woff` 仅含这七个汉字，保留原作字形和行内间距。仅用于这两处题字，其他文字仍使用常规字体。浏览器标签图标 `mark.svg` 采用同一组“珠碧江”字形。
* 专题、图片说明与活动分别在 `topics.mjs`、`photos.mjs` 和 `archive.mjs` 中，双语数组先中文再英文。长文保留其写作语言。
* 公告继承根目录的 `content/announcements/*.mdx`。每份文件写日期 `date: YYYY-MM-DD` 和微信原文链接 `url: https://mp.weixin.qq.com/s/…`。可加标题字段 `title`，旧文补题可在 `notice-titles.json` 里按完整链接填写。没有标题时按日期展示，避免把未经核实的内容写成公告。
* 本站仅列出往期活动，更新招募、联系方式、车次、收费或二维码前先与当期负责人核实。文章中的历史信息与现在的接待安排分开管理。
* 照片源自仓库 `public`。如替换照片，在当前子目录单独安装 sharp 后运行 `node prepare.cjs`，审核并提交生成的 `images` 和 `sizes.json`。常规文字更新无需此步骤。
* 编辑完成后重新构建和运行检查。测试覆盖站内页面可达性、语言切换链接、站点地图、图片、影音、PDF 和旧地址。微信和地图等外部服务需另行抽查。

## 发布与域名

`main` 中的 `village/` 是新版源代码，`gh-pages` 存放构建后的发布文件。主分支的 Vercel 配置运行新版构建与测试。发布分支不自动从主分支同步，修改源码后须重新构建并发布。保留 `.nojekyll`、`_headers` 和 `_redirects`。不要将仓库根目录、旧项目配置或原始活动资料直接上传至托管服务。

生产站点为 [laoshivillage.org](https://laoshivillage.org/)，托管于 Cloudflare Pages 的 `laoshivillage` 项目。根域名与 `www` 均已绑定，后者通过 `_redirects` 保留路径并转到主域名。旧站 Vercel 项目仅作整站跳转，规则由根目录的 `vercel.json` 管理。保留旧项目和域名绑定才能让老书签继续工作。不要将新域名绑定到旧 Vercel 项目，以免产生循环。

### 发布一次网站更新

1. 在仓库根目录运行 `python3 village/package.py`。程序会重建、测试并打包。
2. 登录 Cloudflare，在 Workers & Pages 选择已有的 `laoshivillage` 项目，使用 Create deployment，上传 `village/laoshivillage-cloudflare.zip`。先用 Preview 环境核对页面，再将同一个包发布至 Production。日常更新不必改 DNS。
3. 检查首页、英文版、公告、自然学校、音视频与资料下载。确认 `www` 和旧域名下的原有地址指向新站对应页面。
4. 生产站使用 Direct Upload。仅向 GitHub 推送源码不会更新 Cloudflare。GitHub Pages 另用 `gh-pages` 分支保留发布副本，发布该副本前要在标准构建与测试之后运行 `node village/legacy.mjs` 以携带旧域名专用设置，更新前核对该分支的 HEAD，保留版本历史以便回滚。

若发布有误，在 Pages 的 Deployments 中选择上一次成功部署并回滚。若新域名临时停用，应同时撤回 Vercel 对旧域名的跳转以维持访问。
