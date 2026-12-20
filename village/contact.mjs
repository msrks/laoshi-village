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
      <p>${t('想来村里走走，或有个想法想和我们聊聊？','Planning a visit or have an idea to share?')}</p>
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
          <label>${t('接收回复的邮箱或手机号','Email or mobile number for replies')}<input name="reply" type="text" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off" required maxlength="254" placeholder="${t('任选一种填写','Enter either one')}"></label>
        </div>
        <label>${t('留言内容','Message')}
          <textarea name="message" rows="4" required maxlength="2000" placeholder="${t('写下你的问题或建议，最多 2000 字。','Share your question or suggestion in up to 2,000 characters.')}"></textarea>
        </label>
        <label class="v-trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
        <div class="v-agreement">
          <label class="v-consent"><input type="checkbox" required name="consent" aria-labelledby="v-accept v-terms">
            <span id="v-accept">${t('我已阅读并同意','I have read and agree to the')}</span>
          </label>
          <details class="v-privacy">
            <summary id="v-terms">${t('《留言须知》','message terms')}</summary>
            <p>${t('你留下的联系方式只用于回复这次留言。境外服务 FormSubmit 会将称呼、联系方式、主题和留言转发至老市村网站的联系邮箱，并保留提交记录 30 天。邮件副本保存在 Outlook 中，由网站联系人谭喜云管理。','Your contact details are used only to reply to this message. FormSubmit processes your name, contact details, topic and message outside mainland China and forwards them to the village website’s inbox. It keeps submissions for 30 days. Tan Xiyun manages the email copy in Outlook.')}</p>
            <p>${t('请勿填写身份证号、银行账号或孩子的个人资料。如需更正、删除留言，或希望换一种方式联系，请通过','Please leave out ID numbers, bank details and children’s personal information. To correct or delete a message, or to contact us another way, use ')}<a href="${href('announcements')}">${t('老市居民小组微信公众号','the residents’ WeChat account')}</a>${t('联系我们。','.')}</p>
          </details>
        </div>
        <button type="submit" class="v-send">${t('发送留言','Send message')}${icon('arrow')}</button>
      </form>
      <p class="v-status" role="status" tabindex="-1"></p>
      <button class="v-again source" type="button" hidden>${t('再写一条','Write another message')}</button>
    </div>
  </section>`
}
