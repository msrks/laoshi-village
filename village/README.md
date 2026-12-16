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

* 专题、图片说明与活动分别在 `topics.mjs`、`photos.mjs` 和 `archive.mjs` 中，双语数组先中文再英文。长文保留其写作语言。
* 公告继承根目录的 `content/announcements/*.mdx`。每份文件写日期 `date: YYYY-MM-DD` 和微信原文链接 `url: https://mp.weixin.qq.com/s/…`。可加标题字段 `title`，旧文补题可在 `notice-titles.json` 里按完整链接填写。没有标题时按日期展示，避免把未经核实的内容写成公告。
* 本站仅列出往期活动，更新招募、联系方式、车次、收费或二维码前先与当期负责人核实。文章中的历史信息与现在的接待安排分开管理。
* 照片源自仓库 `public`。如替换照片，在当前子目录单独安装 sharp 后运行 `node prepare.cjs`，审核并提交生成的 `images` 和 `sizes.json`。常规文字更新无需此步骤。
* 编辑完成后重新构建和运行检查。测试覆盖站内页面可达性、语言切换链接、站点地图、图片、影音、PDF 和旧地址。微信和地图等外部服务需另行抽查。

## 发布与域名

`main` 中的 `village/` 是新版源代码，`gh-pages` 存放构建后的发布文件。主分支的 Vercel 配置运行新版构建与测试。发布分支不自动从主分支同步，修改源码后须重新构建并发布。保留 `.nojekyll`、`_headers` 和 `_redirects`。不要将仓库根目录、旧项目配置或原始活动资料直接上传至托管服务。

Cloudflare Pages 可以直接上传构建目录的内容，或在有 Git 授权时连接 `gh-pages` 分支，以根目录作为输出，不执行构建。先验证预览网址，再在同一账户绑定 `laoshivillage.org` 和 `www.laoshivillage.org`。域名生效后检查证书、www 跳转、旧链接和移动端。若原站管理方允许，最后在原域名按路径和查询参数做永久跳转。

发布有误时用托管平台的上一次成功部署回滚，或从前一版 Git 提交重新生成。域名尚未验证时保持原站运行。
