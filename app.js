'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 home:'M3 11 12 3 21 11 M5 10V21H10V14H14V21H19V10',
 experience:'M3 7H21V20H3ZM9 7V4H15V7M3 12Q12 16 21 12M12 12V15',
 projects:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 journal:'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
 lab:'M9 3H15M10 3V10L4 20Q4 21 6 21H18Q20 21 20 20L14 10V3M8 14H16',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V17',
 xr:'M3 7Q12 5 21 7L22 15Q21 20 16 17L13 14H11L8 17Q3 20 2 15ZM7 11H8M16 11H17',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
 arrow:'M4 12H20M14 6L20 12 14 18',download:'M12 3V15M7 10L12 15 17 10M4 16V21H20V16',
 pin:'M12 22Q-2 8 8 4A8 8 0 0 1 16 4Q26 8 12 22M14 10A2 2 0 1 1 10 10A2 2 0 1 1 14 10',
 mail:'M2 5H22V19H2ZM2 6L12 14 22 6',play:'M6 4L20 12 6 20Z'
}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const pages={home:'Home',experience:'Experience',projects:'Projects',journal:'Journal',lab:'Optical Lab'}
const main=$('main'),dlg=$('dialog'),inside=$('#inside'),P=profile
$('.brand span').textContent=P.name
$('nav').innerHTML=Object.entries(pages).map(([id,t])=>`<a href="#${id}">${icon(id)}${t}</a>`).join('')
$('#sound').innerHTML=icon('mute')
$('#studio').innerHTML=icon('lock')
$('#xr').innerHTML=icon('xr')+' XR <i></i>'
$('footer').innerHTML=`<span>${esc(P.name)} · ${esc(P.location)}</span><div><a href="mailto:${esc(P.email)}">${icon('mail')} Email</a><a href="${esc(P.linkedin)}">LinkedIn ↗</a><a href="${esc(P.github)}">GitHub ↗</a></div><small>AI-generated concept artwork</small>`
let enabled=false,ac,tag='All',posts=[],loadError=false
const files=new Map()
function show(title,html,wide=false){
 $('#caption').textContent=title
 dlg.className=wide?'wide':''
 inside.innerHTML=html
 if(!dlg.open)dlg.showModal()
 inside.scrollTop=0
}
$('#close').onclick=()=>dlg.close()
dlg.onclose=()=>{inside.replaceChildren();if(typeof releaseDemo==='function')releaseDemo()}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
$('#sound').onclick=()=>{
 enabled=!enabled
 $('#sound').innerHTML=icon(enabled?'audio':'mute')
 $('#sound').setAttribute('aria-pressed',enabled)
}
document.addEventListener('click',e=>{
 if(!enabled||!e.target.closest('button,a,summary')||!window.AudioContext)return
 ac??=new AudioContext()
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.frequency.setValueAtTime(640,t);o.frequency.exponentialRampToValueAtTime(1360,t+.075)
 g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.21)
 o.connect(g).connect(ac.destination);o.start();o.stop(t+.22)
})
$('#xr').onclick=()=>{
 const on=document.body.classList.toggle('hud')
 $('#xr').setAttribute('aria-pressed',on);redraw()
}
const cvBtn=`<button data-cv>${icon('download')}Download CV (PDF)</button>`
const cards=()=>P.projects.map(p=>`<a class="glass card" href="#projects/${p.id}"><img src="./assets/media/${p.image}" alt=""><div><small>${esc(p.type)}</small><h3>${esc(p.title)}</h3></div><b>↗</b></a>`).join('')
function home(){
 return `<section class="hero"><div class="status"><i></i>${esc(P.status)} <span></span>${icon('pin')}${esc(P.location)}</div>
 <h1>${esc(P.name)}</h1><h2>${esc(P.role)}</h2><p>${esc(P.intro)}</p>
 <div class="actions"><a class="btn blue" href="#projects">Explore projects ${icon('arrow')}</a>${cvBtn}</div></section>
 <section class="showcase glass"><div class="row"><h2>Selected projects</h2><a href="#projects">View all ${icon('arrow')}</a></div><div class="cards">${cards()}</div></section>`
}
function experience(){
 return `<div class="row"><h1>Experience</h1>${cvBtn}</div><div class="cols"><div class="timeline">${P.timeline.map(([date,title,org,txt],i)=>`<details class="glass" ${i?'':'open'}><summary><small>${esc(date)}</small><h3>${esc(title)}</h3>${esc(org)}</summary><p>${esc(txt)}</p></details>`).join('')}</div>
 <aside class="glass"><h2>Skills & interests</h2>${Object.entries(P.skills).map(([k,v])=>`<h3>${esc(k)}</h3><p>${esc(v)}</p>`).join('')}</aside></div>`
}
function media(src,title,poster=''){
 const url=files.get(src)||src
 const yt=url.match(/^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:[?&#/]|$)/i)
 const vm=url.match(/^https:\/\/(?:(?:www\.|player\.)?vimeo\.com\/(?:video\/)?)(\d+)/i)
 if(yt||vm)return `<iframe title="${esc(title)}" src="${yt?'https://www.youtube-nocookie.com/embed/'+yt[1]:'https://player.vimeo.com/video/'+vm[1]}" allowfullscreen></iframe>`
 if(!/^(https:\/\/|blob:|\.\/assets\/)/i.test(url))return '<p>Choose an MP4, WebM or HTTPS video URL.</p>'
 return `<video controls playsinline preload="metadata" aria-label="${esc(title)}" poster="${esc(poster)}" src="${esc(url)}"></video>`
}
function project(id){
 const p=P.projects.find(v=>v.id===id)
 if(!p)return `<h1>Projects</h1><div class="cards projects">${cards()}</div><h2>Video demos</h2><div class="videos">${P.projects.flatMap(v=>v.videos.map((m,i)=>`<section class="glass">${media(m.src,m.title,m.poster)}<h3>${esc(m.title)}</h3><a href="#projects/${v.id}/${i+2}">${esc(v.title)} ↗</a></section>`)).join('')}</div>`
 const slides=[['Concept artwork',`<img alt="AI-generated concept illustration" src="./assets/media/${p.image}">`],['System layout',`<div class="diagram">${p.diagram.map(t=>'<b>'+esc(t)+'</b>').join('<span>→</span>')}</div>`],...p.videos.map(v=>[v.title,media(v.src,v.title,v.poster)])]
 if(p.demo)slides.push([p.demo==='ring'?'Illustrative Lorentzian drop-port response at 1550 nm. This curve is simulated.':'Idealized 4f relay with equal focal lengths. This thin-lens model illustrates inversion.',interactiveDemo(p.demo)])
 let index=Number(location.hash.split('/')[2])||0
 if(!slides[index])index=0
 return `<a href="#projects">← All projects</a><h1>${esc(p.title)}</h1><div class="cols"><section class="glass gallery"><div class="stage">${slides[index][1]}</div><div class="actions">${slides.map(([t],i)=>`<a class="btn ${i===index?'blue':''}" href="#projects/${id}/${i}">${i>1?icon('play')+'Demo '+(i-1):t}</a>`).join('')}</div><p>${index===0?'AI-generated illustration':esc(slides[index][0])}</p><div class="chips">${p.specs.map(t=>'<b>'+esc(t)+'</b>').join('')}</div></section><article class="glass"><small>${esc(p.context)}</small><p>${esc(p.overview)}</p><h3>Method</h3><p>${esc(p.method)}</p><h3>Results</h3><p>${esc(p.result)}</p><a href="#lab">Open refraction lab ↗</a></article></div>`
}
function markdown(src){
 const render=new marked.Renderer()
 render.html=({text})=>esc(text)
 render.link=({href,tokens})=>/^(https?:\/\/|mailto:|#)/i.test(href)?`<a href="${esc(href)}">${render.parser.parseInline(tokens)}</a>`:render.parser.parseInline(tokens)
 render.image=({href,text})=>{
 if(!/^(https:\/\/|\.\/assets\/)/i.test(href))return esc(text)
 if(text.startsWith('video:')||/\.(mp4|webm)($|\?)/i.test(href))return media(href,text)
 return `<img loading="lazy" src="${esc(files.get(href)||href)}" alt="${esc(text)}">`
 }
 return marked.parse(src.replace(/^\$\$(.+?)\$\$$/gm,(_,s)=>'\n> '+s+'\n'),{renderer:render})
}
function journal(id){
 const all=[...posts,...P.articles]
 const item=all.find(p=>p.title===id)
 if(item)return `<article class="glass reading"><a href="#journal">← Journal</a><h1>${esc(item.title)}</h1><small>${esc(item.tags.join(' · '))}</small><div class="markdown">${markdown(item.body)}</div></article>`
 const tags=['All',...new Set(all.flatMap(a=>a.tags))]
 return `<h1>Photonics & XR Journal</h1><div class="actions">${tags.map(t=>`<button data-tag="${esc(t)}" class="${tag===t?'blue':''}">${esc(t)}</button>`).join('')}</div><div class="entries">${all.filter(p=>tag==='All'||p.tags.includes(tag)).map(p=>`<a class="glass entry" href="#journal/${encodeURIComponent(p.title)}"><small>${esc(p.tags.join(' · '))}</small><h2>${esc(p.title)} ↗</h2></a>`).join('')}</div>`
}
function route(){
 if(dlg.open)dlg.close()
 let [key,id]=location.hash.slice(1).split('/')
 if(!Object.hasOwn(pages,key))key='home'
 try{id=decodeURIComponent(id||'')}catch{id=''}
 document.body.dataset.view=key
 document.title=pages[key]+' · '+P.name
 $$('nav a').forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 main.innerHTML=({home,experience,projects:project,journal,lab})[key](id)
 if(key==='lab')bindLab()
 if($('#model'))bindModel()
 window.scrollTo(0,0);main.focus({preventScroll:true})
 if(!reduced.matches)main.animate([{opacity:.3,transform:'translateY(14px) scale(.989)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.15,.83,.3,1.14)'})
 redraw()
}
main.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-cv'))show('CV preview · '+P.name,`<div class="cv"><a class="btn blue" download="Omer-Saglam-CV.pdf" href="${P.cv}">${icon('download')}Download CV (PDF)</a><a href="${P.cv}" target="_blank" rel="noopener">Open PDF ↗</a></div><img class="resume" src="${P.preview}" alt="One-page CV of ${esc(P.name)}">`)
 if(b.dataset.tag){tag=b.dataset.tag;route()}
}
addEventListener('hashchange',route)
document.addEventListener('error',e=>{if(e.target.tagName==='VIDEO'&&e.target.isConnected)e.target.replaceWith(document.createTextNode('Video unavailable. Check the file path, codec or host permissions.'))},true)
const local=location.protocol==='file:'
const ready=local?Promise.resolve():fetch('./posts.json',{cache:'no-store'}).then(r=>r.json()).then(data=>{
 if(!Array.isArray(data)||!data.every(p=>typeof p.title==='string'&&Array.isArray(p.tags)&&typeof p.body==='string'))throw Error()
 posts=data
 if(location.hash.startsWith('#journal')&&!dlg.open)route()
}).catch(()=>{loadError=true})
route()
