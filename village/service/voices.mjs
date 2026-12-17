// YT-08 and YT-09 belong to one deposit. The archive retains the unmodified originals.
export const voiceSlug='salt-154/wu-donglian'
export const voiceTitle=['吴冬莲口述｜1999年“8·20”事件','Wu Donglian remembers 20 August 1999']
export const deposit=[
  [['吴冬莲口述录音','Oral history of Wu Donglian'],['“8·20”事件亲历者 · 25分36秒','Eyewitness account · 25 min 36 sec'],['吴冬莲回忆1999年8月20日的老市村。保留完整录音，录制日期待考。','Wu Donglian recalls 20 August 1999 in Laoshi. The full recording is preserved. Its recording date has yet to be confirmed.']],
  [['吴冬莲肖像','Portrait of Wu Donglian'],['口述者照片 · 1536 × 2048','Photograph · 1536 × 2048'],['与口述录音一同提供的照片，拍摄日期待考。','The photograph accompanied the oral history. The date of the photograph has yet to be confirmed.']]
]
export function oralHistory({t,tr,base,href,link,icon},standalone=false){
  const name=t('吴冬莲','Wu Donglian')
  const salt=href('salt-154')
  const mp4=base+'audio/yt-08.m4a',mp3=base+'audio/yt-08.mp3',photo=base+'images/yt-09.webp'
  const text=t('1999年8月20日，老市村发生了乡亲们所说的“封村抓人”事件。吴冬莲亲历了那一天。这段录音里，她用自己的话讲起当年的经历。','On 20 August 1999, residents recall their village being surrounded and people being taken away. Wu Donglian was there. In this recording she tells the story in her own words.')
  const label=t('吴冬莲讲述1999年“8·20”事件','Wu Donglian’s account of 20 August 1999')
  const listening=`<section class="oral${standalone?' oral-page':''}" id="oral-history" aria-labelledby="voice-title">
    <div class="oral-head"><span class="kicker">${t('老市口述史','ORAL HISTORY')}　 /　1999.08.20</span>
    <div id="voice-title">${standalone?`<h1>${t('吴冬莲口述','Wu Donglian')}</h1>`:`<h2>${t('听吴冬莲讲述“8·20”','Wu Donglian remembers 20 August')}</h2>`}</div></div>
    <figure><a href="${photo}" aria-label="${t('查看吴冬莲完整照片','View full photograph of Wu Donglian')}"><img src="${photo}" alt="${t('吴冬莲戴着绿色头巾，双手交叠坐在楼梯旁','Wu Donglian in a green headscarf, sitting beside a staircase with her hands folded')}" width="1536" height="2048" decoding="async" loading="${standalone?'eager':'lazy'}"></a>
    <figcaption>${name}　·　<a href="${salt}#YT-09">YT-09</a></figcaption></figure>
    <div class="oral-player">
    <p>${text}</p>
    <div class="oral-meta"><a href="${salt}#YT-08">YT-08</a><span>${t('完整原声','Full recording')}　<time datetime="PT25M36S">25:36</time></span></div>
    <audio controls preload="none" aria-label="${label}"><source src="${mp4}" type="audio/mp4"><source src="${mp3}" type="audio/mpeg">${t('请使用下方链接收听。','Please use the audio links below.')}</audio>
    <div class="oral-files"><a href="${mp4}" download="${name}-YT-08.m4a">${icon('down')}${t('下载录音','Download')} · M4A</a><a href="${mp3}">${t('备用播放','Listen in MP3')}${t(' · MP3','')}</a><a href="${photo}">${t('查看原图','Full photo')}</a></div>
    </div>
    <div class="oral-context">${standalone?`<a href="${salt}#event-2">${t('读1999年居民来信的记载','Read about the 1999 letter')}</a>${link('salt-154',t('了解154亩盐田的来龙去脉','Read the full salt field history'),'more',icon('arrow'))}`:`<a href="#event-2">${t('回看“8·20”大事记','Go to the 1999 entry')}</a>${link(voiceSlug,t('打开口述专页','Open the oral history page'),'more',icon('arrow'))}`}</div>
    </section>`
  if(!standalone)return listening
  const crumb=`<div class="crumb">${link('')}${icon('next')}${link('salt-154')}${icon('next')}${t('亲历者口述','Oral history')}</div>`
  return {title:tr(voiceTitle),lead:text,picture:'yt-09',body:`<div class="records">${crumb}${listening}</div>`}
}
