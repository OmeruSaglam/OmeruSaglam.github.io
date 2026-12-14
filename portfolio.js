'use strict'
'use strict'
const ranks=['Not learned','Exploring','Practiced','Independent','Advanced','Mastered']
const hints=['Still on my list','I understand the basics','I have done it with guidance','I can do it on my own','I can troubleshoot it','I can teach it confidently']
const palette=['#007ccc','#008267','#7451d1','#bf518a','#ba660c','#3762ac','#147887','#92552e']
const languageLabels={turkish:'Native',english:'C1 · IELTS 7.5',finnish:'A2',japanese:'Basic'}
const languageRanks={languages:3,turkish:5,english:4,finnish:2,japanese:1}
const mapDefaults=[
 ['hub0',-1120,85,0,[
 'turkish english finnish japanese','listen languages speak resolve','awareness plan - reliable mentor','care cook budget tools lead','style independent fix navigate'
 ],'languages:turkish,english,finnish,japanese,speak,listen listen:awareness,speak speak:resolve,mentor awareness:care,plan plan:budget,reliable reliable:mentor,tools mentor:lead care:style,cook cook:independent,budget budget:independent tools:fix,navigate navigate:lead fix:independent'],
 ['hub2',0,-30,2,[
 'lasers gaussian wave polar coatings','fibres simulation optics fourier','integrated measurement - design tolerance','detectors analysis uncertainty color'
 ],'optics:gaussian,wave,simulation,design lasers:gaussian,fibres wave:fourier,polar polar:coatings gaussian:simulation fibres:integrated,simulation simulation:integrated integrated:measurement fourier:design design:tolerance,color measurement:detectors,analysis detectors:analysis analysis:uncertainty uncertainty:tolerance'],
 ['xr',1120,65,1,[
 'gratings waveguide display pancake','eyebox near quality','distortion stereo - gaze foveation','integration runtime pose latency'
 ],'gratings:waveguide waveguide:eyebox,near display:near,quality,pancake pancake:quality near:eyebox,stereo,quality eyebox:distortion distortion:integration quality:gaze gaze:foveation foveation:latency stereo:runtime integration:runtime runtime:pose pose:latency']
]
function starterMap(){
 const pos={},links=[]
 const branches=profile.branches.map((b,k)=>{
  const [id,x,y,tone,rows,paths]=mapDefaults[k]
  rows.forEach((row,r)=>{
   const cells=row.split(' ')
   cells.forEach((skill,j)=>{
    const dx=j-(cells.length-1)/2
    pos[skill==='-'?id:skill]=[x+dx*212+Math.round(22*Math.sin(r*2+j*4+k)),y+(r-2)*183+Math.round(24*Math.cos(3*j+r+k))]
   })
  })
  for(const entry of paths.split(' ')){
   const [key,children]=entry.split(':')
   for(const child of children.split(','))links.push([key,child])
  }
  return {...b,id,color:palette[tone]}
 })
 links.push(['tools','measurement'],['plan','design'],['fourier','gratings'],['tolerance','eyebox'],['color','display'])
 pos.near[1]-=42
 pos.languages[0]+=45
 pos.languages[1]+=18
 return {version:3,branches,pos,links}
}
// Upgrade maps saved before the Life merge, keeping custom nodes, links and edits.
function upgradeMap(old){
 if(!old)return starterMap()
 if(old.version>=3)return old
 const fresh=starterMap(),ids=new Set(fresh.branches.flatMap(b=>b.nodes.map(n=>n[0])))
 const originals=new Set('awareness listen plan speak budget resolve cook independent reliable care tools style fix mentor navigate lead optics design measurement simulation analysis waveguide gaze integration'.split(' '))
 const previous=new Map(old.branches.flatMap(b=>b.nodes.map(n=>[n[0],n])))
 const retained=new Set()
 for(const b of fresh.branches){
  b.nodes=b.nodes.filter(n=>!originals.has(n[0])||previous.has(n[0])).map(n=>{
   const existing=previous.get(n[0])
   if(!existing)return n
   if(existing[5]==='#lab')existing[5]=n[5]||''
   if(existing[0]==='optics'&&existing[4].startsWith('Use the Optical Lab'))existing[4]=n[4]
   return existing
  })
  const was=old.branches.find(v=>v.id===b.id)
  if(was)b.color=was.color
 }
 function preserve(key,p){
  let [x,y]=p
  while(Object.values(fresh.pos).some(([a,b])=>Math.abs(a-x)<190&&Math.abs(b-y)<160))y+=184
  fresh.pos[key]=[x,y]
 }
 for(const b of old.branches){
  const builtIn=['hub0','hub1','hub2'].includes(b.id)
  let dest=fresh.branches.find(v=>v.id===(b.id==='hub1'?'hub0':b.id))
  if(!builtIn){
   dest={...b,nodes:[]}
   fresh.branches.push(dest)
   preserve(b.id,old.pos[b.id])
  }
  for(const n of b.nodes){
   if(ids.has(n[0])&&builtIn)continue
   if(ids.has(n[0])){
    for(const d of fresh.branches)d.nodes=d.nodes.filter(v=>v[0]!==n[0])
    delete fresh.pos[n[0]]
   }
   if(n[5]==='#lab')n[5]=''
   dest.nodes.push(n)
   const [x,y]=old.pos[n[0]],[u,v]=old.pos[b.id],[a,c]=fresh.pos[dest.id]
   preserve(n[0],[a+x-u,c+y-v])
  }
 }
 for(const b of fresh.branches){retained.add(b.id);for(const n of b.nodes)retained.add(n[0])}
 for(const id of Object.keys(fresh.pos))if(!retained.has(id))delete fresh.pos[id]
 const links=old.links.filter(pair=>pair.every(id=>retained.has(id)))
 for(const [a,b] of fresh.links){
  if(retained.has(a)&&retained.has(b)&&(!originals.has(a)||!originals.has(b))&&!links.some(p=>p.includes(a)&&p.includes(b)))links.push([a,b])
 }
 fresh.links=links
 return fresh
}
let graph,previousMap=typeof publicMap!=='undefined'?publicMap:null
graph=upgradeMap(previousMap)


const allNodes=()=>graph.branches.flatMap(b=>b.nodes)
const branchOf=id=>graph.branches.find(b=>b.id===id||b.nodes.some(n=>n[0]===id))
const findNode=id=>allNodes().find(n=>n[0]===id)
const related=id=>graph.links.filter(pair=>pair.includes(id)).map(pair=>findNode(pair.find(k=>k!==id))).filter(Boolean)
function rankOf(id){return publicLevels[id]??(typeof publicMap==="undefined"||!publicMap.version?languageRanks[id]:undefined)??-1}
function badge(node,level){
 const lock=level<=0?'<span class="padlock">'+icon('lock')+'</span>':''
 return `<span class="gem ${level<=0?'frost':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${esc(node[2])}"/></svg>${lock}</span>`
}
function findSkill(){
 show('Find a skill','<label>Search by name or branch<input id="query" type="search" autocomplete="off"></label><div id="matches"></div>')
 const q=$('#query')
 function list(){
  const term=q.value.toLocaleLowerCase().trim()
  $('#matches').innerHTML=graph.branches.map(b=>b.nodes.filter(n=>(n[1]+' '+b.name).toLocaleLowerCase().includes(term)).map(n=>`<button data-result="${n[0]}"><span>${esc(n[1])}</span><small>${esc(b.name)}</small></button>`).join('')).join('')||'<p>No matching skills.</p>'
  $$('[data-result]').forEach(btn=>btn.onclick=()=>{
   const id=btn.dataset.result
   dlg.close();openOrbitSkill(id)
  })
 }
 q.oninput=list;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#matches button')?.click()}}
 list();q.focus()
}
function viewNode(id){
 const b=branchOf(id),n=findNode(id)
 const linked=related(id)
 const initial=rankOf(id)

 show(b.name+' · '+b.title,`<div class="skillPanel" style="--accent:${b.color}"><div class="skillHead">${badge(n,initial)}<div><h2>${esc(n[1])}</h2><small>${ranks[initial]||'Not rated'}</small></div></div>
 <p>${esc(n[3])}</p><div class="quest"><strong>${n[4]?"✦ Practice quest":"✦ "+esc(b.name)}</strong><br>${esc(n[4])} ${n[5]?'<a href="'+esc(n[5])+'">Try it ↗</a>':''}</div>
 ${languageLabels[id]||id==='languages'?'<p>Language labels come from my CV. The five-point skill rating is an estimate.</p>':''}
 <h3>${linked.length?"Connected skills":""}</h3><div class="actions">${linked.map(v=>`<button data-related="${v[0]}">${esc(v[1])} ↗</button>`).join('')}</div></div>`)
 $$('[data-related]').forEach(btn=>btn.onclick=()=>viewNode(btn.dataset.related))
}
const editMode=false
let resizeWatcher
function skills(){return orbitPage()}
function bindTree(){bindOrbit()}
const symbols=Object.fromEntries(profile.branches.flatMap(b=>b.nodes.map(n=>[n[1],n[2]])))
Object.assign(symbols,{
 Star:'M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
 Music:'M9 18V5L21 2V15M9 18A3.5 3.5 0 1 1 2 18A3.5 3.5 0 1 1 9 18M21 15A3.5 3.5 0 1 1 14 15A3.5 3.5 0 1 1 21 15',
 Coding:'M7 6L1 12 7 18M17 6L23 12 17 18M14 3L10 21',
 Languages:'M2 5H15M8 2V5M12 5Q11 14 2 18M4 8Q6 13 12 16M13 21L18 10 23 21M15 17H21',
 Camera:'M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 Growth:'M12 22V12Q2 12 2 3Q13 3 12 12M12 18Q12 7 22 7Q22 18 12 18',
 Strength:'M2 9V15M5 6V18M19 6V18M22 9V15M5 12H19',
 Reading:'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
 Travel:'M12 22A10 10 0 1 1 12 2A10 10 0 1 1 12 22M2 12H22M12 2Q3 12 12 22Q21 12 12 2',
 Science:'M9 3H15M10 3V10L4 20Q4 21 6 21H18Q20 21 20 20L14 10V3M8 14H16',
 Diploma:'M1 9L12 3 23 9 12 15ZM5 12V18Q12 22 19 18V12M22 9V17',
 Ideas:'M9 17Q0 6 12 2Q24 6 15 17ZM10 21H14',
 Flight:'M12 2L22 20 12 16 2 20Z',
 Water:'M12 2Q-4 21 12 22Q28 21 12 2ZM8 14Q8 18 12 18',
 Clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 15',
 Art:'M12 2A10 10 0 1 0 12 22Q16 22 14 18Q12 14 19 15Q24 15 21 8Q18 2 12 2M7 8H8M12 6H13M16 9H17M6 13H7'
})
function descendants(id){
 const ids=new Set([id])
 for(const key of ids)for(const [child,parent] of Object.entries(graph.parents)){
  if(parent===key)ids.add(child)
 }
 return ids
}
function customSkill(id){return /^s[0-9a-f]{32}$/i.test(id)}
function setParent(id,parent,move=true){
 const before=graph.parents[id]
 if(!parent){delete graph.parents[id];return}
 if(before===parent||descendants(id).has(parent)||branchOf(parent)!==branchOf(id))return
 graph.parents[id]=parent
 if(move){
  const [x,y]=graph.pos[id],[u,v]=freePoint(graph.pos[parent],183)
  for(const key of descendants(id)){
   const [a,b]=graph.pos[key];graph.pos[key]=[a+u-x,b+v-y]
  }
 }
}
function adoptSingle(id){
 if(!customSkill(id)||graph.parents[id])return
 const links=related(id)
 if(links.length===1&&branchOf(id)===branchOf(links[0][0]))setParent(id,links[0][0])
}
// Older maps recorded connections without a parent. Recover unambiguous custom links.
if(!graph.parents){
 graph.parents={}
 for(const [id] of allNodes())adoptSingle(id)
}
function freePoint(center,gap){
 for(let j=0;j<8000;j++){
  const r=gap*.69*Math.sqrt(j),a=j*2.39996
  const p=[Math.round(center[0]+Math.cos(a)*r),Math.round(center[1]+Math.sin(a)*r)]
  if(Object.values(graph.pos).every(([x,y])=>Math.hypot((x-p[0])*.84,y-p[1])>=gap))return p
 }
 return [center[0]+gap,center[1]]
}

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
 <div class="mapTools"><button id="searchMap" title="Find a skill" aria-label="Find a skill"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg></button></div></div>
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
    if(t.skill)children.push({...t,name:'About '+findNode(t.skill)[1],items:[],ids:[t.skill]})
    for(const [i,n] of children.entries()){
     const count=children.length
     const a=2*Math.PI*i/count+(count===4?Math.PI/4:0)
     const r=Math.max(1,count/6)
     const cx=x+196*r*Math.cos(a),cy=y+159*r*Math.sin(a)
     if(n.children&&n.key!==t.key){
      const sub=make(n,'topic',cx,cy,32,obj)
      if(unfolded.has(n.key)){
       const list=n.items.slice()
       if(n.skill)list.push({...n,name:'About '+findNode(n.skill)[1],items:[],ids:[n.skill]})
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

 $('#minus').onclick=()=>zoom(.8);$('#plus').onclick=()=>zoom(1.25)
 $('#reset3D').onclick=fit
 $('#outward').onclick=()=>{unfolded.clear();layout();fit()}
 orbitScene={request,reveal}
 resizeWatcher=new ResizeObserver(resize);resizeWatcher.observe(view)
 resize()
 // The branch toolbar gets its height during the first layout.
 resize()
}

const omerPrefs=window.omerSettings
profile.projects=window.projectCatalog||profile.projects
const projectImage=p=>p.image.startsWith('data:image/')?p.image:'./assets/media/'+p.image
let album,albumReady,albumError
function loadAlbum(){
 if(albumReady)return
 albumReady=true
 const script=document.createElement('script')
 script.src='./photos.js'
 script.onload=script.onerror=()=>{
  album=window.photoAlbum
  albumError=!Array.isArray(album)
  refreshPhotos()
 }
 document.head.append(script)
}
function refreshPhotos(){
 if(document.body.dataset.view==='photos')main.innerHTML=photos()
}
function photos(){
 if(albumError)return '<h1>Photos</h1><p>Could not load photos.js. Reload to try again.</p>'
 if(!album){loadAlbum();return '<h1>Photos</h1><p>Opening gallery…</p>'}
 return `<div class="row"><h1>Photos</h1></div>`+
 (album.length?`<section class="photoWall">${album.map((p,i)=>`<figure class="glass snapshot">
 <button data-photo="${i}" aria-label="Enlarge ${esc(p.title)}"><img loading="lazy" src="${esc(p.src)}" alt="${esc(p.title)}"></button>
 <figcaption><h3>${esc(p.title)}</h3><div>${esc(p.description)}</div></figcaption></figure>`).join('')}</section>`
 :`<section class="glass emptyPhotos"><span>${icon('photos')}</span><h2>My photo album</h2><p>No photos yet. This is where I’ll share moments from the lab and beyond.</p></section>`)
}
function lightbox(i){
 const p=album[i]
 show(p.title,`<img class="fullPhoto" src="${esc(p.src)}" alt="${esc(p.title)}"><p class="captionText">${esc(p.description)}</p>`+
 (album.length>1?`<div class="row"><button id="prevPhoto">← Previous</button>${i+1} / ${album.length}<button id="nextPhoto">Next →</button></div>`:''),true)
 if(album.length>1){
  $('#prevPhoto').onclick=()=>lightbox((i+album.length-1)%album.length)
  $('#nextPhoto').onclick=()=>lightbox((i+1)%album.length)
 }
}
document.addEventListener('keydown',e=>{
 if(!document.querySelector('#nextPhoto'))return
 if(e.key==='ArrowRight')$('#nextPhoto').click()
 if(e.key==='ArrowLeft')$('#prevPhoto').click()
})
document.addEventListener('click',e=>{

 const b=e.target.closest('[data-photo]')
 if(b)lightbox(Number(b.dataset.photo))
})

'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
 home:'M3 11 12 3 21 11 M5 10V21H10V14H14V21H19V10',
 experience:'M3 7H21V20H3ZM9 7V4H15V7M3 12Q12 16 21 12M12 12V15',
 projects:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 photos:'M3 5H21V19H3Z M3 16L9 10L14 15L17 12L21 16 M16 9a1 1 0 1 0 0-.01',
 journal:'M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 15V17',
 skills:'M12 21V13M12 16L5 10M12 16L19 10M12 12V6M2 7H7V12H2ZM17 7H22V12H17ZM9 2H15V7H9Z',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
 arrow:'M4 12H20M14 6L20 12 14 18',download:'M12 3V15M7 10L12 15 17 10M4 16V21H20V16',
 pin:'M12 22Q-2 8 8 4A8 8 0 0 1 16 4Q26 8 12 22M14 10A2 2 0 1 1 10 10A2 2 0 1 1 14 10',
 mail:'M2 5H22V19H2ZM2 6L12 14 22 6',play:'M6 4L20 12 6 20Z'
}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const pages={home:'Home',experience:'Experience',projects:'Projects',photos:'Photos',journal:'Journal',skills:'Skill Tree'}
const main=$('main'),dlg=$('dialog'),inside=$('#inside'),P=profile
$('.brand span').textContent=P.name
$('nav').innerHTML=Object.entries(pages).map(([id,t])=>`<a href="#${id}">${icon(id)}${t}</a>`).join('')
$('#sound').innerHTML=icon('mute')

$('footer').innerHTML=`<span>${esc(P.name)} · ${esc(P.location)}</span><div><a href="mailto:${esc(P.email)}">${icon('mail')} Email</a><a href="${esc(P.linkedin)}">LinkedIn ↗</a><a href="${esc(P.github)}">GitHub ↗</a></div><small><a href="#home">Back to home ↑</a></small>`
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
dlg.onclose=()=>{if(dlg.open)return;inside.replaceChildren();orbitScene?.request()}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
wireSound()
const cvBtn=`<button data-cv>${icon('download')}Download CV (PDF)</button>`
const cards=(list=P.projects)=>list.map(p=>`<a class="glass card" href="#projects/${p.id}"><img src="${esc(projectImage(p))}" alt=""><div><small>${esc(p.type)}</small><h3>${esc(p.title)}</h3></div><b>↗</b></a>`).join('')
function home(){
 return `<section class="hero"><div class="status"><i></i>${esc(P.status)} <span></span>${icon('pin')}${esc(P.location)}</div>
 <h1>${esc(P.name)}</h1><h2>${esc(P.role)}</h2><p>${esc(P.intro)}</p>
 <div class="actions"><a class="btn blue" href="#projects">Explore projects ${icon('arrow')}</a>${cvBtn}</div></section>
 <section class="showcase glass"><div class="row"><h2>Selected projects</h2><a href="#projects">View all ${icon('arrow')}</a></div><div class="cards">${cards(P.projects.slice(0,3))}</div></section>`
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
 if(!p){
  const videos=P.projects.flatMap(v=>v.videos.map((m,i)=>`<section class="glass">${media(m.src,m.title,m.poster)}<h3>${esc(m.title)}</h3><a href="#projects/${v.id}/${i+1+(v.diagram.length?1:0)}">${esc(v.title)} ↗</a></section>`))
  return `<h1>Projects</h1><div class="cards projects">${cards()}</div>`+(videos.length?`<h2>Video demos</h2><div class="videos">${videos.join('')}</div>`:'')
 }
 const picture=(src,caption)=>`<img alt="${esc(caption||p.title)}" src="${esc(src)}">`
 const caption=p.caption??'AI-generated illustration'
 const slides=[['Cover',picture(projectImage(p),caption),caption]]
 if(p.diagram.length)slides.push(['System layout',`<div class="diagram">${p.diagram.map(t=>'<b>'+esc(t)+'</b>').join('<span>→</span>')}</div>`,'System layout'])
 p.videos.forEach((v,i)=>slides.push(['Video '+(i+1),media(v.src,v.title,v.poster),v.title]))
 if(p.demo)slides.push(['Interactive demo',interactiveDemo(p.demo),p.demo==='ring'?'Illustrative Lorentzian drop-port response at 1550 nm. This curve is simulated.':'Idealized 4f relay with equal focal lengths. This thin-lens model illustrates inversion.'])
 p.images?.forEach((im,i)=>slides.push(['Photo '+(i+1),picture(im.src,im.caption),im.caption]))
 let index=Number(location.hash.split('/')[2])||0
 if(!slides[index])index=0
 const section=(name,text)=>text?`<h3>${name}</h3><p>${esc(text)}</p>`:''
 return `<a href="#projects">← All projects</a><h1>${esc(p.title)}</h1><div class="cols"><section class="glass gallery"><div class="stage">${slides[index][1]}</div><div class="actions">${slides.length>1?slides.map(([t],i)=>`<a class="btn ${i===index?'blue':''}" href="#projects/${id}/${i}">${esc(t)}</a>`).join(''):''}</div><p>${esc(slides[index][2])}</p><div class="chips">${p.specs.map(t=>'<b>'+esc(t)+'</b>').join('')}</div></section><article class="glass projectStory"><small>${esc(p.context)}</small><p>${esc(p.overview)}</p>${section('Method',p.method)}${section('Results',p.result)}<div class="actions">${/^https:\/\//i.test(p.url)?`<a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">Project link ↗</a>`:''}<a href="#skills">Explore related skills ↗</a></div></article></div>`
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
 main.innerHTML=({home,experience,projects:project,photos,journal,skills})[key](id)
 if($('#model'))bindModel()
 window.scrollTo(0,0);main.focus({preventScroll:true})
 if(!reduced.matches)main.animate([{opacity:.3,transform:'translateY(14px) scale(.989)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.15,.83,.3,1.14)'})
 if(key==='skills')bindTree()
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
