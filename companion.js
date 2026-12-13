'use strict'
;(()=>{
const pet=document.createElement('button')
pet.id='miniOmer'
pet.type='button'
pet.setAttribute('aria-label','Mini Ömer. Tap for an experiment, drag to carry, use arrow keys to move, or press M for actions.')
pet.title='Mini Ömer · Tap for science · Drag to carry · Right-click or hold for actions'
const stage=document.createElement('canvas')
stage.width=520;stage.height=560
stage.setAttribute('aria-hidden','true')
pet.append(stage)
let render
try{render=avatarRenderer(stage)}catch{render=null}
let lastRender=-100,look=-1,started=0,gaze=0,target=0
const scenes={
 bench:['Laser bench',7.4,'A little to the left… There! Right on target.'],
 vr:['XR headset',6.6,'One more cube! Wait, where did my desk go?'],
 cheer:['Happy dance',2.2,'My results match the simulation!'],
 prism:['Prism',4.6,'I keep a spare rainbow in my pocket.'],
 atom:['Atom',4.6,'Tiny model. Very busy electrons.'],
 flask:['Flask',4.6,'I think this one needs a bigger flask.'],
 wave:['Wave',2.5,'Hi from Joensuu!']
}
const counts={},bubble=document.createElement('div'),menu=document.createElement('div')
bubble.id='omerSpeech';bubble.hidden=true
menu.id='omerActions';menu.hidden=true
menu.setAttribute('role','group');menu.setAttribute('aria-label','Mini Ömer actions')
pet.setAttribute('aria-controls',menu.id)
document.body.append(bubble,menu)
let speechTimer,routeTimer
function quiet(){clearTimeout(speechTimer);bubble.hidden=true}
function place(el){
 const w=el.offsetWidth,h=el.offsetHeight
 const above=y-tall()-h-10
 const left=clamp(x-w*.5,8,innerWidth-w-8)
 el.style.left=left+'px'
 el.style.top=clamp(above>55?above:y+size()*.38,8,innerHeight-h-8)+'px'
 el.style.setProperty('--tip',clamp(x-left,20,w-20)+'px')
 el.classList.toggle('below',above<=55)
}
function say(text){
 quiet()
 if(hidden||hold||dlg.open||editMode||!menu.hidden)return
 bubble.textContent=text;bubble.hidden=false;place(bubble)
 speechTimer=setTimeout(quiet,Math.max(3900,text.length*78))
}
function speak(key){
 const lines=omerPrefs.lines[key]
 quiet()
 if(!lines?.length||hidden||hold)return
 const i=counts[key]||0
 say(lines[i%lines.length]);counts[key]=i+1
}
document.addEventListener('click',e=>{
 const item=e.target.closest('.timeline summary')?.parentElement
 if(item&&!item.open)speak('timeline/'+$$('.timeline details').indexOf(item))
})
addEventListener('mapEditing',()=>{clearTimeout(routeTimer);quiet();options(false)})
function greet(){
 const tab=document.body.dataset.view,path=location.hash.slice(1)
 speak(tab==='projects'&&Object.hasOwn(omerPrefs.lines,path)?path:tab)
}
let due
function schedule(){due=omerPrefs.interval?performance.now()+omerPrefs.interval*1000:Infinity}
schedule()
addEventListener('omerChange',()=>{
 schedule();quiet()
 for(const k of Object.keys(counts))delete counts[k]
 dlg.addEventListener('close',greet,{once:true})
})
function options(show){
 menu.hidden=!show;pet.setAttribute('aria-expanded',show)
 if(show){quiet();pose('idle');draw();place(menu);menu.firstChild.focus({preventScroll:true})}
 else wake()
}
for(const [id,[name]] of Object.entries(scenes)){
 const btn=document.createElement('button')
 btn.type='button';btn.textContent=name
 btn.onclick=()=>{options(false);pet.focus({preventScroll:true});science(id);draw()}
 menu.append(btn)
}
document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target))options(false)},true)
document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){options(false);pet.focus()}})
menu.onfocusout=e=>{if(!menu.hidden&&e.relatedTarget&&!menu.contains(e.relatedTarget))options(false)}
pet.oncontextmenu=e=>{e.preventDefault();if(!hold)options(true)}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!hold)target=clamp((e.clientX-x)/155,-1,1)*clamp(2-Math.abs(e.clientY-y)/240,0,1)
},{passive:true})
function animateRig(now,force=false){
 if(hidden||dlg.open||editMode)return
 if(!force&&now-lastRender<(mode==='idle'?70:33))return
 lastRender=now
 const t=reduced.matches?1.6:now/1000
 const lean=mode==='carry'?vx*.00038:0
 const u=reduced.matches?.52:clamp((now-started)/(next-started),0,1)
 gaze+=((reduced.matches?0:target)-gaze)*.24
 if(render)render(mode,look,t,lean,u,gaze,!bubble.hidden)
 else{
  stage.style.display='none'
  const poses=['idle','sit','walk','wave','carry','fall','flask','atom','prism','bench','vr','cheer']
  const col=['bench','vr','cheer'].includes(mode)?Math.min(7,Math.floor(u*8)):Math.floor(t*8)%8,row=Math.max(0,poses.indexOf(mode))
  pet.style.setProperty('--frame',col);pet.style.setProperty('--row',row)
  pet.style.setProperty('--side',look===1?-1:1)
  pet.classList.add('stillRig')
 }
}
const toggle=document.createElement('button')
toggle.className='orb'
toggle.id='petToggle'
toggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 10v1m8-1v1m-8 4q4 4 8 0"/></svg>'
document.querySelector('.tools').prepend(toggle)
document.body.append(pet)
const key='aero-mini-omer',rand=(lo,hi)=>lo+Math.random()*(hi-lo)
let x=0,y=0,vx=0,vy=0,direction=1,mode='',next=0,landing=null,hold=null,last=0,raf=0,hidden=false,experiment=0,walkTo=0
try{hidden=localStorage.getItem(key)==='hide'}catch{}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const floor=()=>innerHeight-8
const tall=()=>pet.offsetHeight
const size=()=>pet.offsetWidth
function ledges(){
 const out=[]
 for(const el of document.querySelectorAll('.showcase,.card,.timeline details,main aside,main article,.gallery,.entry,footer,.mapDock')){
  const r=el.getBoundingClientRect()
  if(r.top<tall()+20||r.top>floor()-12||r.width<size()*1.3)continue
  out.push({y:r.top,left:r.left+size()*.5,right:r.right-size()*.5,el})
 }
 out.push({y:floor(),left:size()*.5,right:innerWidth-size()*.5})
 return out
}
function pose(name,seconds=rand(5,10)){
 mode=name;pet.dataset.action=name;started=performance.now();next=started+seconds*1000;lastRender=-100
}
function draw(){
 const flip=['flask','atom','prism','bench','vr'].includes(mode)?(x>innerWidth*.5?-1:1):direction
 if(!bubble.hidden)place(bubble)
 look=flip;animateRig(performance.now(),reduced.matches)
 pet.style.transform='translate3d('+Math.round(x-size()/2)+'px,'+Math.round(y-tall())+'px,0)'
}
function home(){
 if(hidden||hold||!menu.hidden||dlg.open||editMode)return
 const edges=ledges()
 landing=edges.find(e=>e.el?.matches('.showcase'))||edges.find(e=>e.el?.matches('.mapDock'))||edges.at(-1)
 x=landing.el?.matches('.showcase')?clamp(innerWidth*.635,landing.left,landing.right):innerWidth-size()*.72
 if(document.body.dataset.view==='skills'){
  landing=edges.at(-1);x=size()*.58
  landing.y=innerHeight-(innerWidth<710?133:14);landing.right=x+8
 }
 y=landing.y;direction=-1;vx=vy=0
 pose(landing.el&&!reduced.matches?'sit':'idle',rand(5,9));draw();wake()
}
let deck=[],lastScene='',roamed=false
function science(name=Object.keys(scenes)[experiment++%Object.keys(scenes).length],auto=false){
 const [,duration,line]=scenes[name]
 due=omerPrefs.interval?performance.now()+(duration+omerPrefs.interval)*1000:Infinity
 lastScene=name
 pose(name,duration)
 if(!auto){say(line);soundEffect(['select','water','open'][experiment%3])}
 wake()
}
function choose(){
 if(mode==='walk'||mode==='fall'){pose(landing?.el?'sit':'idle',rand(1,3));return}
 if(scenes[mode]){pose(landing?.el?'sit':'idle',rand(2,4));return}
 if(performance.now()<due){
  if(!roamed&&Math.random()<.36&&document.body.dataset.view!=='skills'&&landing){
  const {left:l,right:h}=landing
  walkTo=clamp(x+(x>(l+h)/2?-1:1)*rand(80,230),l,h)
  direction=Math.sign(walkTo-x)||1;pose('walk',8);roamed=true
  }else{roamed=false;pose(landing?.el?'sit':'idle',rand(2,4))}
 }else{
  roamed=false
  if(!deck.length){
   deck=['prism','atom','flask','cheer','wave']
   for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
   }
   deck.splice(2,0,'vr');deck.push('bench')
   const end=deck.length-1
   if(lastScene==='bench'||(lastScene!=='vr'&&Math.random()<.5)) [deck[2],deck[end]]=[deck[end],deck[2]]
  }
  science(deck.pop(),true)
 }
}
function wake(){if(!raf&&!hidden&&!document.hidden)raf=requestAnimationFrame(tick)}
function tick(t){
 raf=0
 const dt=Math.min(.04,(t-last)/1000);last=t
 if(hidden||document.hidden)return
 animateRig(t)
 if(!menu.hidden)return
 if(hold){if(!reduced.matches)wake();return}
 if(reduced.matches&&mode!=='fall')return
 if(!dlg.open&&!editMode){
  if(mode==='fall'){
   vy+=1650*dt;x=clamp(x+vx*dt,size()/2,innerWidth-size()/2)
   vx*=.96
   const dest=ledges().filter(e=>e.y>=y-1&&x>=e.left-2&&x<=e.right+2).sort((a,b)=>a.y-b.y)[0]||{y:floor(),left:size()/2,right:innerWidth-size()/2}
   y+=vy*dt
   if(y>=dest.y){y=dest.y;landing=dest;vx=vy=0;pose(dest.el?'sit':'idle',4);soundEffect('drop')}
   draw()
  }else if(mode==='walk'){
   const d=walkTo-x
   if(Math.abs(d)<2){x=walkTo;choose()}
   else x+=Math.sign(d)*Math.min(Math.abs(d),dt*55)
   draw()
  }else if(t>next||(['idle','sit'].includes(mode)&&t>=due)){choose();draw()}
 }
 wake()
}
function reflect(){
 quiet();menu.hidden=true;pet.hidden=hidden
 toggle.title=hidden?'Show Mini Ömer':'Hide Mini Ömer'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.setAttribute('aria-pressed',!hidden)
 if(!hidden){home();animateRig(performance.now(),true)}
}
toggle.onclick=()=>{hidden=!hidden;try{localStorage.setItem(key,hidden?'hide':'show')}catch{}reflect()}
pet.onpointerdown=e=>{
 if(e.button!==0||hold)return
 e.preventDefault();pet.setPointerCapture(e.pointerId)
 quiet();hold={since:e.timeStamp,id:e.pointerId,x:e.clientX,y:e.clientY,dx:x-e.clientX,dy:y-e.clientY,last:e.clientX,t:e.timeStamp,moved:false}
 vx=vy=0;pose('carry');animateRig(performance.now(),true);soundEffect('select')
}
pet.onpointermove=e=>{
 if(e.pointerId!==hold?.id)return
 if(Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>4)hold.moved=true
 vx=clamp((e.clientX-hold.last)*1000/Math.max(4,e.timeStamp-hold.t),-490,490)
 hold.last=e.clientX;hold.t=e.timeStamp
 x=clamp(e.clientX+hold.dx,size()/2,innerWidth-size()/2)
 y=clamp(e.clientY+hold.dy,tall(),floor())
 
 draw()
}
pet.onpointerup=pet.onpointercancel=pet.onlostpointercapture=e=>{
 if(e.pointerId!==hold?.id)return
 const moved=hold.moved,long=e.timeStamp-hold.since>460
 if(e.timeStamp-hold.t>75)vx=0
 hold=null
 if(!moved&&e.type==='pointerup'){if(long)options(true);else science()}
 else{landing=null;pose('fall');vy=0;if(reduced.matches){vx=0;y=floor()}}
 draw();wake()
}
pet.onclick=e=>{if(e.detail===0){science();draw();wake()}}
pet.onkeydown=e=>{
 if(e.key.toLowerCase()==='m'){e.preventDefault();options(true);return}
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 x=clamp(x+(e.key==='ArrowRight'?25:e.key==='ArrowLeft'?-25:0),size()/2,innerWidth-size()/2)
 y=clamp(y+(e.key==='ArrowDown'?25:e.key==='ArrowUp'?-25:0),tall(),floor())
 landing=null;pose('idle');draw()
}
let scrollTimer
addEventListener('scroll',()=>{
 if(hidden||hold||!landing?.el)return
 const top=landing.el.getBoundingClientRect().top
 if(top>tall()&&top<innerHeight){y=top;draw()}
 else{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{if(!hold)home()},120)}
},{passive:true})
addEventListener('resize',()=>{options(false);home()})
addEventListener('hashchange',()=>{
 clearTimeout(routeTimer);quiet();options(false)
 routeTimer=setTimeout(()=>{home();greet()},420)
})
document.addEventListener('visibilitychange',wake)
reduced.addEventListener('change',home)
reflect()
routeTimer=setTimeout(()=>{if(!hold&&experiment===0&&menu.hidden){home();greet()}},480)
})()
