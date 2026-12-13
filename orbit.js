'use strict'
// A topic can also represent a rateable skill. Its children remain hidden until opened.
const studyPaths={
 hub0:[
  ['communication','Communication','speak','listen languages mentor resolve lead','speak'],
  ['personal','Self-management','awareness','awareness care plan reliable'],
  ['living','Independent living','independent','cook style budget','independent'],
  ['practical','Practical skills','tools','tools fix navigate'],
  ['language','Languages','languages','turkish english finnish japanese','languages','communication']
 ],
 hub2:[
  ['physics','Optical physics','optics','wave gaussian polar fourier','optics'],
  ['design','Optical design','design','design simulation coatings tolerance'],
  ['devices','Photonic devices','integrated','lasers fibres integrated detectors'],
  ['testing','Measurement & analysis','measurement','measurement analysis uncertainty color']
 ],
 xr:[
  ['display','Display optics','near','near display waveguide gratings pancake'],
  ['vision','Visual perception','stereo','stereo eyebox distortion quality'],
  ['tracking','Tracking & rendering','gaze','gaze pose foveation'],
  ['systems','XR systems','integration','integration runtime latency']
 ]
}
function topicList(b){
 return (studyPaths[b.id]||[['general','Skills',null,'']]).map(([key,label,emblem,children,parent,under])=>({key,label,emblem,children:children.split(' '),parent,under}))
}
function topicFor(b,id){
 const topics=topicList(b)
 while(id&&graph.parents?.[id])id=graph.parents[id]
 return (topics.find(t=>id&&t.parent===id)||topics.find(t=>t.key===graph.topicAssignments?.[id])||topics.find(t=>t.children.includes(id))||topics[0]).key
}
function catalog(){
 const root={name:'Skill Tree',key:'all',items:[],ids:[]}
 for(const b of graph.branches){
  const branch={key:b.id,name:b.name,ink:b.color,items:[],ids:b.nodes.map(n=>n[0]),symbol:b.id}
  root.items.push(branch)
  root.ids.push(...branch.ids)
  const topics=topicList(b).map(t=>({...t,name:t.label,ink:b.color,items:[],ids:[],symbol:t.emblem,skill:b.nodes.find(n=>n[0]===t.parent)?.[0]}))
  for(const n of b.nodes){
   const t=topics.find(t=>t.key===topicFor(b,n[0]))
   t.ids.push(n[0])
   if(t.skill!==n[0]&&!graph.parents[n[0]])t.items.push({key:'node-'+n[0],name:n[1],skill:n[0],ids:[n[0]],ink:b.color,items:[],symbol:n[0]})
  }
  for(const t of topics.filter(t=>t.under&&t.ids.length)){
   const parent=topics.find(p=>p.key===t.under)
   parent.ids.push(...t.ids)
   parent.items.splice(1,0,t)
  }
  branch.items=topics.filter(t=>!t.under&&t.ids.length)
  if(!studyPaths[b.id])branch.items=topics[0].items
 }
 return root
}
const orbitIcons={
 hub0:'M12 21C9 17 2 13 2 8C2 2 9 1 12 7C15 1 22 2 22 8C22 13 15 17 12 21ZM5 12H9L11 9 14 15 16 12H19',
 hub2:'M2 20L12 3 22 20ZM1 13H14L23 9M14 13H23M14 13L23 17',
 xr:'M2 7Q12 4 22 7V16Q19 21 14 16L12 14 10 16Q5 21 2 16ZM6 11H9M15 11H18M7 5V3H17V5'
}
let orbitScene
const unfolded=new Set()
function orbitPage(){
 return `<section class="space explorer roaming">
 <div class="mapTitle"><h1>Skill Tree</h1><span id="score"></span>
 <div class="mapTools"><button id="searchMap" title="Find a skill" aria-label="Find a skill"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg></button><button id="mode" class="blue">Edit map</button></div></div>
 <div id="trail" aria-label="Branch shortcuts"></div>
 <div id="cosmos" tabindex="0" aria-label="Continuous skill map. Drag to pan, scroll to zoom, shift-drag to rotate. Use arrow keys to pan and Home to fit."><canvas aria-hidden="true"></canvas><div id="planets"></div></div>
 <div class="mapDock"><button id="outward">Collapse all</button><span id="orbitMessage" role="status">Open topics to reveal skills · Drag to roam · Scroll or pinch to zoom</span>
 <div class="zoom"><button id="minus" aria-label="Zoom out">−</button><button id="reset3D">Fit all</button><button id="plus" aria-label="Zoom in">+</button></div></div>
 </section>`
}
function openOrbitSkill(id,showInfo=true){
 orbitScene.reveal(id,showInfo)
 if(showInfo)requestAnimationFrame(()=>{if($('#cosmos'))viewNode(id)})
}
function bindOrbit(){
 resizeWatcher?.disconnect()
 const view=$('#cosmos'),canvas=$('#cosmos canvas'),ctx=canvas.getContext('2d'),field=$('#planets')
 let w=0,h=0,frame=0,root,bodies=[],lines=[],groups=[],motion=null,small=false
 let cam={x:0,y:0,k:1,yaw:0,pitch:0},initial=true
 const all=allNodes()
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function extent(set,marginX=103,marginY=88){
  const xs=set.map(p=>p.x),ys=set.map(p=>p.y)
  const l=Math.min(...xs)-marginX,r=Math.max(...xs)+marginX,t=Math.min(...ys)-marginY+13,b=Math.max(...ys)+marginY+13
  return {x:(l+r)/2,y:(t+b)/2,k:Math.min(w/(r-l),h/(b-t),1.38),yaw:0,pitch:0}
 }
 function glide(goal,instant=false){
  motion=instant||reduced.matches?null:{from:{...cam},goal,start:performance.now()}
  if(!motion)cam=goal
  request()
 }
 function fit(){glide(extent(bodies))}
 function make(item,kind,x,y,z,parent){
  const leaf=kind==='leaf',hub=kind==='hub'
  const id=leaf?'node-'+item.skill:item.key
  const level=leaf?rankOf(item.skill):-1
  const amount=item.ids.filter(id=>rankOf(id)>0).length
  const opened=unfolded.has(id)
  let info=leaf?(level<=0?(level===0?'Locked':'Unrated'):languageLabels[item.skill]||ranks[level]):hub?item.ids.length+' skills':(opened?'− Hide':'+ '+(item.ids.length+' skills'))
  const el=document.createElement('button')
  el.type='button';el.className='planet '+(hub?'primaryWorld':leaf?'leaf':'topic')+(leaf&&level<=0?' dormant':'')
  el.dataset.world=id
  if(leaf)el.dataset.skill=item.skill
  if(!leaf&&!hub)el.setAttribute('aria-expanded',opened)
  el.style.setProperty('--tone',item.ink)
  el.setAttribute('aria-label',item.name+', '+info)
  el.title=item.name+(leaf?' · '+info:hub?' · Center branch':opened?' · Collapse':' · Expand')
  const shape=orbitIcons[item.symbol]||findNode(item.symbol)?.[2]||symbols.Star
  el.innerHTML=`<span class="sphere"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(shape)}"/></svg>${leaf&&level<=0?'<span class="padlock">'+icon('lock')+'</span>':''}</span><span class="orbitName"><strong>${esc(item.name)}</strong><small>${esc(info)}</small></span>`
  el.style.setProperty('--arc',360*amount/Math.max(1,item.ids.length)+'deg')
  const p={id,x,y,z,el,item,kind,parent}
  el.dataset.parent=parent?.id||''
  el.onclick=e=>{
   if(block&&e.detail)return
   if(leaf){viewNode(item.skill);return}
   if(hub){glide(extent(groups.find(g=>g[0]===p)));return}
   const previous=project(p)
   const before=extent(bodies)
   const overview=Math.abs(cam.k-before.k)<.01&&Math.hypot(cam.x-before.x,cam.y-before.y)<5
   if(opened)unfolded.delete(id);else unfolded.add(id)
   layout()
   const target=bodies.find(q=>q.id===id)
   if(!target)return
   const goal={...cam,x:target.x-(previous[0]-w/2)/cam.k,y:target.y-(previous[1]-h/2)/cam.k}
   const neighborhood=[target]
   for(const node of neighborhood)neighborhood.push(...bodies.filter(q=>q.parent===node))
   if(!opened){
    const bounds=extent(neighborhood)
    const k=Math.min(Math.max(cam.k,.83),Math.max(bounds.k,.64))
    const dx=Math.max(0,w/2/k-265),dy=Math.max(0,h/2/k-238)
    goal.x=bounds.x+Math.max(-dx,Math.min(dx,goal.x-bounds.x))
    goal.y=bounds.y+Math.max(-dy,Math.min(dy,goal.y-bounds.y))
    goal.k=k
    if(neighborhood.some(q=>graph.parents[q.item.skill]))Object.assign(goal,bounds)
   }
   cam.x+=target.x-p.x;cam.y+=target.y-p.y
   const whole=extent(bodies)
   glide(overview&&(opened||whole.k>=.66)?whole:goal)
   target.el.focus({preventScroll:true})
  }
  el.onfocus=()=>{if(!el.matches(':focus-visible')||motion)return
   const [u,v]=project(p)
   if(u<55||u>w-55||v<65||v>h-65)glide({...cam,x:p.x,y:p.y})
  }
  if(parent)lines.push([parent,p])
  bodies.push(p);field.append(el)
  return p
 }
 function layout(){
  root=catalog()
  field.replaceChildren();bodies=[];lines=[];groups=[]
  $('#score').textContent='✦ '+all.filter(n=>rankOf(n[0])>0).length+' / '+all.length+' unlocked'
  $('#trail').innerHTML=root.items.map(b=>`<button style="--tone:${b.ink}" data-go="${b.key}">${esc(b.name)}</button>`).join('')
  let offset=0
  for(const [bi,b] of root.items.entries()){
   const first=bodies.length
   const hub=make(b,'hub',0,0,bi%2?34:-14)
   const topics=studyPaths[b.key]?b.items:[{...b,key:'group-'+b.key,name:'Skills',symbol:'speak'}]
   // Allocate space only on the side where a topic opens.
   const left=topics.some((t,j)=>!(j%2)&&unfolded.has(t.key))
   const right=topics.some((t,j)=>j%2&&unfolded.has(t.key))
   for(const [j,t] of topics.entries()){
    const sx=j%2?1:-1,sy=j<2?-1:1,open=unfolded.has(t.key)
    const x=sx*((sx===1?right:left)?320:small?278:111),y=sy*(open?230:small?116:153)+(j%2?10:-10)
    const obj=make(t,'topic',x,y,((j+bi)%3-1)*42,hub)
    if(!open)continue
   const children=t.items.slice()
    if(t.skill)children.push({...t,name:'Rate '+findNode(t.skill)[1],items:[],ids:[t.skill]})
    for(const [i,n] of children.entries()){
     const count=children.length
     const a=2*Math.PI*i/count+(count===4?Math.PI/4:0)
     const r=Math.max(1,count/6)
     const cx=x+196*r*Math.cos(a),cy=y+159*r*Math.sin(a)
     if(n.children&&n.key!==t.key){
      const sub=make(n,'topic',cx,cy,32,obj)
      if(unfolded.has(n.key)){
       const list=n.items.slice()
       if(n.skill)list.push({...n,name:'Rate '+findNode(n.skill)[1],items:[],ids:[n.skill]})
       const ox=x+sx*485,oy=y+sy*295
       // Keep the language cluster outside the communication ring.
       sub.x=ox;sub.y=oy
       list.forEach((v,k)=>make(v,'leaf',ox+193*Math.cos(k*6.283/list.length),oy+150*Math.sin(k*6.283/list.length),k%2?30:-25,sub))
      }
     }else make(n,'leaf',cx,cy,40*Math.sin(a+bi),obj)
    }
   }
   // Attach nested skills directly to their visible parents, including custom chains.
   const members=bodies.slice(first)
   // Reserve an outer arc for families so their links do not run through the topic title.
   for(const anchor of members){
    if(anchor.kind!=='leaf')continue
    const id=anchor.item.skill,keys=[...descendants(id)]
    if(keys.length<2)continue
    const [x,y]=graph.pos[id]
    const ox=anchor.parent.x,oy=anchor.parent.y
    const offsets=keys.map(k=>[graph.pos[k][0]-x,graph.pos[k][1]-y])
    let best=Infinity,point
    for(let i=0;i<128;i++){
     const a=i*Math.PI/16,r=205+78*Math.floor(i/32),u=ox+r*Math.cos(a),v=oy+r*.87*Math.sin(a)
     let score=Math.hypot(u-anchor.x,v-anchor.y)
     for(const [dx,dy] of offsets){
      for(const q of members)if(q!==anchor){
       const t=Math.max(0,Math.min(1,((q.x-u)*dx+(q.y-v)*dy)/(dx*dx+dy*dy||1)))
       score+=Math.max(0,1.09-Math.hypot((u+dx-q.x)/190,(v+dy-q.y)/155))*2500
       score+=Math.max(0,110-Math.hypot(u+t*dx-q.x,v+t*dy-q.y))*15
      }
      score+=Math.max(0,Math.hypot(u-ox,v-oy)-Math.hypot(u+dx-ox,v+dy-oy))*5
     }
     if(score<best){best=score;point=[u,v]}
    }
    ;[anchor.x,anchor.y]=point
   }
   for(const anchor of members){
    if(anchor.kind!=='leaf')continue
    const parent=anchor.item.skill
    for(const n of branchOf(parent).nodes){
     const key=n[0]
     if(graph.parents[key]!==parent)continue
     const [px,py]=graph.pos[parent],[x,y]=graph.pos[key]
     const child=make({key:'node-'+key,name:n[1],skill:key,ids:[key],ink:b.ink,items:[],symbol:key},
      'leaf',anchor.x+x-px,anchor.y+y-py,anchor.z,anchor)
     members.push(child)
    }
   }
   // Resolve label collisions without moving the branch hub.
   for(let pass=0;pass<15;pass++)for(let i=1;i<members.length;i++){
    const p=members[i]
    for(let j=0;j<i;j++){
     const other=members[j],dx=p.x-other.x,dy=p.y-other.y
     const ux=other===hub?190:175,uy=other===hub?155:126
     if(Math.abs(dx)>=ux||Math.abs(dy)>=uy)continue
     const axis=Math.abs(dx)/ux>Math.abs(dy)/uy?'x':'y'
     const gap=axis==='x'?ux:uy
     const d=p[axis]-other[axis]
     const change=(Math.sign(d)||1)*(gap-Math.abs(d))
     p[axis]+=change*(j?.5:1)
     if(j)other[axis]-=change*.5
    }
   }
   const axis=small?'y':'x'
   const delta=offset-Math.min(...members.map(p=>p[axis]))
   for(const p of members){
    p[axis]+=delta
    if(!small)p.y+=bi%2?-44:28
   }
   offset=Math.max(...members.map(p=>p[axis]))+(small?194:238)
   groups.push(members)
  }
  const lookup=new Map(bodies.filter(p=>p.kind==='leaf').map(p=>[p.item.skill,p]))
  for(const [a,b] of graph.links){
   const u=lookup.get(a),v=lookup.get(b)
   if(u&&v&&u.parent!==v&&v.parent!==u&&(u.parent!==v.parent||customSkill(a)||customSkill(b)))lines.push([u,v,true])
  }
  $$('[data-go]').forEach((el,i)=>el.onclick=()=>glide(extent(groups[i])))
  $('#outward').disabled=!unfolded.size
  request()
 }
 function resize(){
  if(!view.isConnected)return
  if(w===view.clientWidth&&h===view.clientHeight&&!initial)return
  const prev=small
  w=view.clientWidth;h=view.clientHeight;small=w<710
  const ratio=Math.min(2,devicePixelRatio)
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  if(initial||prev!==small)layout()
  glide(extent(bodies),true);initial=false
 }
 function project(p){
  const x=p.x-cam.x,y=p.y-cam.y
  const a=Math.cos(cam.yaw),b=Math.sin(cam.yaw),s=Math.sin(cam.pitch),c=Math.cos(cam.pitch)
  const u=x*a-p.z*b,v=x*b+p.z*a,d=y*s+v*c
  const k=cam.k*2100/Math.max(900,2100-d*cam.k)
  return [w/2+u*k,h/2+(y*c-v*s)*k,d,k]
 }
 function draw(now){
  frame=0
  if(!view.isConnected)return
  if(motion){
   const f=Math.min(1,(now-motion.start)/380)
   for(const k in cam)cam[k]=motion.from[k]+(motion.goal[k]-motion.from[k])*(1-(1-f)**3)
   if(f<1)request();else motion=null
  }
  ctx.clearRect(0,0,w,h)
  view.classList.toggle('distant',cam.k<.53)
  for(let i=1;i<=180;i++){
   const depth=i%5+1
   const x=(w*(i*.618034+1)-cam.x*.035*depth)%w
   const y=(h*(i*.414214+1)-cam.y*.035*depth)%h
   ctx.fillStyle=i%3?'#ffffffb0':'#4cacf044'
   ctx.beginPath();ctx.arc((x+w)%w,(y+h)%h,depth*.53,0,7);ctx.fill()
  }
  for(const p of bodies){
   const [x,y,d,k]=p.at=project(p)
   const base=p.kind==='hub'?106:p.kind==='topic'?62:52
   const scale=Math.max(.24,Math.min(1.48,k))
   p.el.style.setProperty('--diameter',base+'px')
   p.el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale})`
   p.el.style.zIndex=Math.round(2000+d)
   p.el.style.setProperty('--type',Math.min(29,Math.max(p.kind==='hub'?25:17,(p.kind==='hub'?17:12)/scale))+'px')
  }
  function thread(p,q,dash){
   const [x,y]=p.at,[u,v]=q.at
   ctx.beginPath();ctx.moveTo(x,y)
   ctx.quadraticCurveTo((x+u)/2-(v-y)*.15,(y+v)/2+(u-x)*.15,u,v)
   ctx.setLineDash(dash?[5,6]:[])
   ctx.strokeStyle='#ffffffaa';ctx.lineWidth=3.5;ctx.stroke()
   ctx.strokeStyle=p.item.ink+(dash?'6b':'ab');ctx.lineWidth=1.6;ctx.stroke()
  }
  for(const args of lines)thread(...args)
  for(let i=1;i<groups.length;i++)thread(groups[i-1][0],groups[i][0],true)
 }
 function reveal(id,center){
  function visit(t){
   if(t.skill===id&&!t.items.length&&!t.children)return
   if(t!==root&&!root.items.includes(t))unfolded.add(t.key)
   if(t.skill!==id){
    const n=t.items.find(v=>v.ids.includes(id))
    if(n)visit(n)
   }
  }
  const branch=branchOf(id)
  if(!studyPaths[branch.id])unfolded.add('group-'+branch.id)
  visit(root)
  const prev=bodies.find(p=>p.kind==='leaf'&&p.item.skill===id)
  layout()
  const p=bodies.find(p=>p.kind==='leaf'&&p.item.skill===id)
  if(p&&(center||!prev)){
   const family=[p,...bodies.filter(q=>q.parent===p)]
   if(graph.parents[id])family.push(p.parent)
   if(family.length>1)glide(extent(family,98,105))
   else glide({...cam,x:p.x,y:p.y,k:Math.max(cam.k,1)})
  }
  else request()
 }
 function zoom(mult,x=0,y=0){
  motion=null
  const before=cam.k
  cam.k=Math.max(Math.min(.13,before),Math.min(2.4,before*mult))
  cam.x+=x*(1/before-1/cam.k);cam.y+=y*(1/before-1/cam.k);request()
 }
 let drag=null,block=false,pinch=0
 const fingers=new Map()
 function distance(){const [a,b]=[...fingers.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
 view.onpointerdown=e=>{
  if(e.button!==0||fingers.size===2)return
  motion=null
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  ;(e.target.closest('button')||view).setPointerCapture(e.pointerId)
  if(fingers.size===2){block=true;pinch=distance();drag=null}
  else{drag=[e.clientX,e.clientY];block=false}
 }
 view.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2){const n=distance();zoom(n/pinch);pinch=n;return}
  if(!drag)return
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  if(!block&&Math.hypot(dx,dy)<5)return
  block=true
  if(e.shiftKey){
   cam.yaw=Math.max(-.55,Math.min(.55,cam.yaw+dx*.004))
   cam.pitch=Math.max(-.42,Math.min(.42,cam.pitch-dy*.004))
  }else{cam.x-=dx/cam.k;cam.y-=dy/cam.k}
  drag=[e.clientX,e.clientY];request()
 }
 view.onpointerup=view.onpointercancel=e=>{fingers.delete(e.pointerId);drag=null}
 view.onwheel=e=>{
  e.preventDefault()
  const r=view.getBoundingClientRect()
  zoom(Math.exp(-Math.max(-155,Math.min(155,e.deltaY))*.002),e.clientX-r.left-w/2,e.clientY-r.top-h/2)
 }
 view.onkeydown=e=>{
  if(e.key==='Home')fit()
  else if(e.key==='-'||e.key==='+'||e.key==='=')zoom(e.key==='-'?.8:1.25)
  else if(e.key.startsWith('Arrow')){
   motion=null;cam.x+=(e.key==='ArrowRight'?80:e.key==='ArrowLeft'?-80:0)/cam.k
   cam.y+=(e.key==='ArrowDown'?80:e.key==='ArrowUp'?-80:0)/cam.k;request()
  }else return
  e.preventDefault()
 }
 $('#searchMap').onclick=findSkill
 $('#mode').onclick=()=>{editMode=true;camera=null;route()}
 $('#minus').onclick=()=>zoom(.8);$('#plus').onclick=()=>zoom(1.25)
 $('#reset3D').onclick=fit
 $('#outward').onclick=()=>{unfolded.clear();layout();fit()}
 orbitScene={request,reveal}
 resizeWatcher=new ResizeObserver(resize);resizeWatcher.observe(view)
 resize()
 // The branch toolbar gets its height during the first layout.
 resize()
 if(returnSkill&&findNode(returnSkill)){
  reveal(returnSkill,true)
  const parent=findNode(graph.parents[returnSkill])
  $('#orbitMessage').textContent=(parent?parent[1]+' → ':'')+findNode(returnSkill)[1]+' · Tap a skill to rate it'
 }
 returnSkill=null
}
