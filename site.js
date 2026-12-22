const $ = selector => document.querySelector(selector)
const root = document.documentElement
const toggle = $('#paw-switch')
const finePointer = matchMedia('(pointer:fine) and (hover:hover) and (forced-colors:none)')
let enabled = true
try { enabled = localStorage.getItem('pudding-cursor') !== 'off' } catch {}
function updateCursor() {
  toggle.hidden = !finePointer.matches
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.title = enabled ? 'Switch to the standard cursor' : 'Use Pudding’s paw cursor'
  root.classList.toggle('paws',enabled && finePointer.matches)
}
toggle.addEventListener('click',()=>{
  enabled=!enabled
  try { localStorage.setItem('pudding-cursor',enabled?'on':'off') } catch {}
  updateCursor()
})
finePointer.addEventListener('change',updateCursor)
updateCursor()

// A single, short-lived print. Keep it off links, search fields and selections.
const motionOK = matchMedia('(prefers-reduced-motion: no-preference)')
let lastPrint
document.addEventListener('click',event=>{
  if (!enabled || !finePointer.matches || !motionOK.matches || event.detail!==1 ||
      event.pointerType==='touch' || event.defaultPrevented || !window.getSelection()?.isCollapsed) return
  if (!toggle.contains(event.target) && event.target.closest('a, button, summary, label, input, select, textarea, dialog, [contenteditable]')) return
  lastPrint?.remove()
  const print=toggle.querySelector('svg').cloneNode(true)
  lastPrint=print
  print.setAttribute('class','paw-print')
  print.style.left=Math.min(event.clientX,root.clientWidth-17)+'px'
  print.style.top=event.clientY+'px'
  document.body.append(print)
  const stamp=print.animate([
    {opacity:.6,transform:'rotate(-28deg) scale(.72)'},
    {opacity:.65,transform:'rotate(-28deg) scale(1.05)',offset:.2},
    {opacity:0,transform:'translateY(-8px) rotate(-28deg) scale(1)'}
  ],{duration:660,easing:'ease-out'})
  stamp.onfinish=()=>print.remove()
})

if ($('.home')) {
  const menu = Array.from(document.querySelectorAll('nav a'))
  const sections = menu.map(a=>$(a.hash))
  function activeLink(){
    const finish=window.scrollY+innerHeight>=document.documentElement.scrollHeight-4
    const current=finish?sections.length-1:Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=90))
    menu.forEach((a,i)=>{ if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current') })
  }
  window.addEventListener('scroll',activeLink,{passive:true})
  activeLink()
  const cat=$('.pudding')
  if('IntersectionObserver' in window){
    const footprints=new IntersectionObserver(([e])=>{
      if(e.isIntersecting) {
        cat.classList.add('walk')
        footprints.disconnect()
        setTimeout(()=>cat.classList.remove('walk'),2700)
      }
    },{threshold:.45})
    footprints.observe(cat)
  }
  const box=$('#photo')
  if (box.showModal) {
    const info=box.querySelector('.figure-info')
    document.querySelectorAll('.zoom').forEach(a=>a.addEventListener('click',event=>{
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      const {source,caption}=a.dataset
      box.classList.toggle('paper-view',!!source)
      info.hidden=!source
      if(source){
        info.querySelector('span').textContent=caption
        info.querySelector('a').href=source
      }
      // Reserve the new figure's space without reusing the previous image during loading.
      const img=new Image()
      if(source) img.style.aspectRatio=a.dataset.ratio
      img.alt=source ? '' : a.querySelector('img').alt
      img.src=a.href
      box.querySelector('img').replaceWith(img)
      box.showModal()
    }))
    box.querySelector('button').addEventListener('click',()=>box.close())
    box.addEventListener('click',e=>{if(e.target===box)box.close()})
  }
}

if ($('.archive')) {
  const query=$('#query'), year=$('#year'), venue=$('#venue'), clear=$('#clear')
  const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ')
  const groups=Array.from(document.querySelectorAll('.year-block')).map(group=>({
    group,
    papers:Array.from(group.querySelectorAll('article')).map(el=>({
      el, words:norm(Array.from(el.querySelectorAll('h3,.authors,.venue,.award,.status')).map(n=>n.textContent).join(' '))
    }))
  }))
  function filter(change=true){
    const words=norm(query.value).trim().split(/\s+/)
    let count=0
    for (const {group,papers} of groups) {
      let visible=0
      for(const p of papers){
        const show=(!year.value||group.dataset.year===year.value) &&
          (!venue.value||p.el.dataset.venue===venue.value) && words.every(t=>p.words.includes(t))
        p.el.hidden=!show
        if(show) visible++
      }
      group.hidden=!visible
      count+=visible
    }
    $('#count').textContent=count ? count+(count===1?' publication':' publications') : 'No matches. Try another search or reset the filters.'
    const params=new URLSearchParams()
    for(const [k,v] of [['year',year.value],['venue',venue.value],['q',query.value.trim()]]) if(v)params.set(k,v)
    clear.disabled=!params.toString()
    if(change && location.protocol!=='file:') history.replaceState(null,'',location.pathname+(params.toString()?'?'+params:''))
  }
  function readURL(){
    const params=new URLSearchParams(location.search)
    for(const input of [year,venue]){
      input.value=params.get(input.id)||''
      if(input.selectedIndex<0)input.value=''
    }
    query.value=params.get('q')||''
    filter(false)
  }
  for(const input of [year,venue,query])input.addEventListener('input',()=>filter())
  clear.addEventListener('click',()=>{
    year.value=venue.value=query.value=''
    query.focus()
    filter()
  })
  $('.filters').hidden=false
  readURL()
  window.addEventListener('popstate',readURL)
}
