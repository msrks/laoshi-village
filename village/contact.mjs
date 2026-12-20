// The form forwards one private enquiry. It never shares a session with the village forum.
export const topics=[
  ['general','一般留言与建议','General message or suggestion'],
  ['garden-help','社区花园协作','Community garden'],
  ['study','自然教育与研学','Nature education and study visits'],
  ['books','书单与物资','Books and supplies'],
  ['cooperate','机构与项目合作','Partnerships'],
  ['volunteer','志愿参与','Volunteering'],
  ['visit','参访预约','Plan a visit']
]

export function messagePanel({t,href,icon},home=false) {
  return `<section id="contact" class="v-message${home?' wrap':''}" aria-labelledby="v-title">
    <div class="v-intro">
      <h2 id="v-title">${t('给老市留言','Write to Laoshi')}</h2>
      <p>${t('想来村里走走，或有个想法想和我们聊聊？在这里写给谭喜云。留言只发到他的邮箱，不在网站公开。','Planning a visit or have an idea to share? Write to Tan Xiyun. Your message goes to his inbox and stays off the public website.')}</p>
      <a class="source" href="${href('announcements')}">${t('也可以用微信公众号联系','You can also reach us on WeChat')} ${icon('arrow')}</a>
    </div>
    <div class="v-panel">
      <div class="v-wait"><p>${t('可在老市村官网开启浏览器脚本后留言，或通过公众号联系。','Enable JavaScript on the village website to send a message, or contact us on WeChat.')}</p>
      <a class="source" href="https://www.laoshivillage.org/${t('','en/')}#contact">${t('前往官网留言','Open the official website')}</a></div>
      <form class="v-form" method="post" hidden>
        <label>${t('想聊什么','Topic')}
          <select name="topic">${topics.map(([key,cn,en])=>`<option value="${key}" data-label="${cn}">${t(cn,en)}</option>`).join('')}</select>
        </label>
        <div class="v-fields">
          <label>${t('怎么称呼你（选填）','Name (optional)')}<input name="name" autocomplete="name" maxlength="80"></label>
          <label>${t('接收回复的邮箱','Email for replies')}<input name="email" type="email" autocomplete="email" spellcheck="false" autocapitalize="none" required maxlength="254" placeholder="name@example.com"></label>
        </div>
        <label>${t('留言内容','Message')}
          <textarea name="message" rows="4" required maxlength="2000" placeholder="${t('写下你的问题或建议，最多 2000 字。','Share your question or suggestion in up to 2,000 characters.')}"></textarea>
        </label>
        <label class="v-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
        <label class="v-consent"><input type="checkbox" required name="consent">
          <span>${t('我同意为联系和回复，将以上信息通过境外服务转交谭喜云。','I agree to have my information processed outside mainland China and sent to Tan Xiyun to respond to my enquiry.')}</span>
        </label>
        <details class="v-privacy">
          <summary>${t('留言怎样处理？','How is my message handled?')}</summary>
          <p>${t('网站由 Cloudflare 托管。你填写的称呼、邮箱、主题和内容由 FormSubmit 转发。FormSubmit 会保留提交记录 30 天，邮件副本由谭喜云在 Outlook 中管理。请勿填写身份证号、银行账号或孩子的个人资料。如需更正或删除，请通过公众号联系。','Cloudflare hosts the site. FormSubmit forwards your name, email, topic and message. FormSubmit retains submissions for 30 days. Tan Xiyun manages the emailed copy in Outlook. Avoid sending ID numbers, banking details or children’s personal information. Contact us via WeChat for corrections or deletion requests.')}</p>
        </details>
        <button type="submit" class="v-send">${t('发送留言','Send message')}${icon('arrow')}</button>
      </form>
      <p class="v-status" role="status" tabindex="-1"></p>
      <button class="v-again source" type="button" hidden>${t('再写一条','Write another message')}</button>
    </div>
  </section>`
}
