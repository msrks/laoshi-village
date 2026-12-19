// The public draft stays in the current document. No posts or registration requests leave it.
(() => {
  const $=id=>document.getElementById(id)
  const en=document.documentElement.lang==='en', t=(cn,eng)=>en?eng:cn
  document.querySelector('[data-print]')?.addEventListener('click',()=>window.print())
  const field=$('opinion'),issue=$('issue')
  if(!field)return
  const messages=new Map()
  let last=issue.value
  const status=s=>{$('draft-status').textContent=s}
  const update=()=>{
    $('count').textContent=field.value.length+' / 1200'
    messages.set(issue.value,field.value)
    status('')
  }
  function select(key){
    messages.set(last,field.value)
    issue.value=key
    last=key
    field.value=messages.get(key)||''
    update()
  }
  document.querySelectorAll('[data-pick]').forEach(a=>a.addEventListener('click',()=>select(a.dataset.pick)))
  field.addEventListener('input',update)
  issue.addEventListener('change',()=>select(issue.value))
  function format(){
    if(!field.value.trim()){status(t('请先写下意见。','Write a comment first.'));field.focus();return ''}
    return issue.selectedOptions[0].textContent.trim()+'\n\n'+field.value.trim()
  }
  $('copy-opinion').addEventListener('click',async()=>{
    const content=format()
    if(!content)return
    try{await navigator.clipboard.writeText(content);status(t('已复制，尚未提交。','Copied. Nothing was submitted.'))}
    catch{field.focus(); field.select();status(t('请复制选中的文字。','Copy the selected text.'))}
  })
  $('save-opinion').addEventListener('click',()=>{
    const value=format()
    if(!value)return
    const url=URL.createObjectURL(new Blob(['\ufeff'+value+'\n'],{type:'text/plain;charset=utf-8'}))
    const a=document.createElement('a')
    a.download=t('老市议事厅_意见草稿_','Laoshi_forum_draft_')+issue.value+'.txt'
    a.href=url
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    status(t('已请求下载，尚未提交。','Download requested. Nothing was submitted.'))
  })
  $('clear-opinion').addEventListener('click',()=>{
    if(Array.from(messages.values()).some(x=>x)&&!confirm(t('清空本页所有议题的草稿？','Clear drafts for all topics?')))return
    messages.clear()
    field.value=''
    update()
    status(t('草稿已清空。','Drafts cleared.'))
  })
  window.addEventListener('pagehide',()=>{field.value='';messages.clear();update()})
  update()
})()
