'use strict'
const ranks=['Not learned','Exploring','Practiced','Independent','Advanced','Mastered']
const hints=['Still on my list','I understand the basics','I have done it with guidance','I can do it on my own','I can troubleshoot it','I can teach it confidently']
const storageKey='aero.skills.v1:'+location.pathname
const treeKey='aero.map.v2:'+location.pathname
let localSkills={},storeOK=true,editMode=false,linkMode=false,sourceId=null
let camera=null,resizeWatcher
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
try{
 localSkills=JSON.parse(localStorage.getItem(storageKey))||{}
 const old=JSON.parse(localStorage.getItem(treeKey))
 if(old?.branches?.length&&old.links&&old.pos)previousMap=old
}catch{storeOK=false}
graph=upgradeMap(previousMap)


const allNodes=()=>graph.branches.flatMap(b=>b.nodes)
const branchOf=id=>graph.branches.find(b=>b.id===id||b.nodes.some(n=>n[0]===id))
const findNode=id=>allNodes().find(n=>n[0]===id)
const related=id=>graph.links.filter(pair=>pair.includes(id)).map(pair=>findNode(pair.find(k=>k!==id))).filter(Boolean)
function rankOf(id){return localSkills[id]?.level??publicLevels[id]??(typeof publicMap==="undefined"||!publicMap.version?languageRanks[id]:undefined)??-1}
function badge(node,level){
 const lock=level<=0?'<span class="padlock">'+icon('lock')+'</span>':''
 return `<span class="gem ${level<=0?'frost':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${esc(node[2])}"/></svg>${lock}</span>`
}
function skills(){
 if(!editMode)return orbitPage()
 return `<div class="space"><div class="mapTitle"><h1>Skill Tree</h1><span id="score"></span>
 <div class="mapTools"><button id="searchMap" aria-label="Find a skill" title="Find a skill"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg></button><select aria-label="Focus a branch" id="jump"></select><button id="mode" class="blue">${editMode?'Done editing':'Edit map'}</button></div></div>
 <div id="branchShortcuts"></div>
 <div id="editing" ${editMode?'':'hidden'}>
 <select id="topicJump" aria-label="Focus a topic"></select><button id="addBranch">+ Branch</button><button id="addNode">+ Skill</button><button id="link" aria-pressed="false">⇄ Connect</button><button id="undo" aria-label="Undo" title="Undo">↶</button><button id="redo" aria-label="Redo" title="Redo">↷</button>
 <button id="publishLevels">${icon('download')} Export map</button></div>
 <div id="treeStatus" role="status"></div>
 <div id="spaceView" tabindex="0" aria-label="Skill map. Drag to pan. Scroll to zoom. Arrow keys move the view. Press Home to fit.">
 <div id="world"><svg id="threads" aria-hidden="true"></svg><div id="objects"></div></div>
 </div>
 <div class="mapDock"><div class="legend"><i></i> Learned <span>${icon('lock')}</span> Unrated or locked</div>
 <div class="zoom"><button title="Zoom out" aria-label="Zoom out" id="minus">−</button><button id="fit" title="Fit all branches">Fit all</button><button title="Zoom in" aria-label="Zoom in" id="plus">+</button></div></div></div>`
}
function statusText(message){
 if(!$('#treeStatus'))return
 $('#treeStatus').textContent=message||(!storeOK?'Storage unavailable. Export before closing.':linkMode?(sourceId?'Select a second skill to add or remove a connection.':'Pick the first skill to connect.'):editMode?'Drag to arrange · Select a skill or branch to edit · Saved in this browser':'Drag to explore · Scroll or pinch to zoom · Select a skill to see its quest')
}
function mapMarkup(){
 const all=allNodes()
 const prev=$('#jump').value,priorTopic=$('#topicJump').value
 $('#score').textContent='✦ '+all.filter(n=>rankOf(n[0])>0).length+' / '+all.length+' unlocked'
 $('#jump').innerHTML='<option value="">All branches</option>'+graph.branches.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')
 $('#jump').value=branchOf(prev)?prev:''
 $('#branchShortcuts').innerHTML=graph.branches.map(b=>`<button data-center="${b.id}" style="--inkBranch:${b.color}">${esc(b.name)}</button>`).join('')
 $$('[data-center]').forEach(button=>button.onclick=()=>fitMap(button.dataset.center))
 $('#topicJump').innerHTML='<option value="">All topics</option>'+graph.branches.map(b=>`<optgroup label="${esc(b.name)}">${topicList(b).map(t=>`<option value="${b.id}/${t.key}">${esc(t.label)}</option>`).join('')}</optgroup>`).join('')
 $('#topicJump').value=priorTopic
 $('#topicJump').onchange=e=>{
  if(!e.target.value){fitMap();return}
  const [id,key]=e.target.value.split('/'),b=branchOf(id)
  const ids=b.nodes.filter(n=>topicFor(b,n[0])===key).map(n=>n[0])
  if(!ids.length){fitMap(id);return}
  fitMap(id,false,ids)
  $$('.neuron').forEach(el=>el.classList.toggle('topicMatch',ids.includes(el.dataset.id)))
 }
 $('#objects').innerHTML=graph.branches.map(b=>{
 const total=b.nodes.reduce((v,n)=>v+Math.max(0,rankOf(n[0])),0)
 return `<button class="hub" style="--accent:${b.color}" data-id="${b.id}" title="${esc(b.title)}"><strong>${esc(b.name)}</strong><small>${total} / ${b.nodes.length*5} pts</small></button>`+b.nodes.map(n=>{
 const level=rankOf(n[0]),title=ranks[level]||'Unrated',lang=languageLabels[n[0]]
 const group=findNode(graph.parents[n[0]])?.[1]||topicList(b).find(t=>t.key===topicFor(b,n[0])).label
 return `<button class="neuron"  style="--accent:${b.color}" data-id="${n[0]}" data-skill="${n[0]}" aria-label="${esc(n[1])} · ${title}" title="${esc(n[1])} · ${title}">${badge(n,level)}<span class="skillCaption"><span class="nodeName">${esc(n[1])}</span>${group===n[1]?'':'<span class="groupName">'+esc(group)+'</span>'}${lang&&level>0?'<span class="dots proficiency">'+lang+'</span>':level>0?'<span class="dots">'+Array.from({length:5},(_,k)=>'<i class="'+(k<level?'filled':'')+'"></i>').join('')+'</span>':level===0?'<small>Locked</small>':''}</span></button>`
 }).join('')
 }).join('')
 positionMap()
 $('#link').setAttribute('aria-pressed',linkMode)
 $('#undo').disabled=!historyMap.length
 $('#redo').disabled=!futureMap.length
 statusText()
}
function curveFor(a,b){
 const [x,y]=graph.pos[a],[u,v]=graph.pos[b]
 const bend=(v-y)*.15,turn=(u-x)*.15
 return `M${x},${y} C${x+(u-x)*.38+bend},${y+(v-y)*.38-turn} ${u-(u-x)*.38-bend},${v-(v-y)*.38+turn} ${u},${v}`
}
function positionMap(){
 const group=$('#objects')
 for(const obj of group.children){
  const [x,y]=graph.pos[obj.dataset.id]
  obj.style.left=x+'px';obj.style.top=y+'px'
 }
 const paths=[]
 function wire(a,b,color,kind){
  const d=curveFor(a,b)
  paths.push(`<path class="${kind}" data-from="${a}" data-to="${b}" stroke="${color}" d="${d}"/>`)
 }
 for(const b of graph.branches){
  for(const n of b.nodes){
   const [x,y]=graph.pos[n[0]],[u,v]=graph.pos[b.id]
   if(!graph.parents[n[0]]&&!related(n[0]).some(n2=>branchOf(n2[0])===b))wire(b.id,n[0],b.color,'spoke')
  }
 }
 for(const [a,b] of graph.links){
  const branch=branchOf(a),cross=branch!==branchOf(b)
  wire(a,b,branch.color,graph.parents[a]===b||graph.parents[b]===a?'parentEdge':(cross?'bridge ':'')+(rankOf(a)>0&&rankOf(b)>0?'active':'trail'))
 }
 $('#threads').innerHTML=paths.join('')
}
function moveCamera(){
 const view=$('#spaceView'),{x,y,z}=camera
 $('#world').style.transform=`translate3d(${view.clientWidth/2-x*z}px,${view.clientHeight/2-y*z}px,0) scale(${z})`
 view.style.backgroundPosition=`${-x*z*.34}px ${-y*z*.34}px`
 $$('[data-center]').forEach(el=>el.classList.toggle('chosen',el.dataset.center===$('#jump').value))
 $('#fit').textContent=Math.round(z*100)+'% · Fit'
}
function clearTopic(){
 $('#topicJump').value=''
 $$('.topicMatch').forEach(el=>el.classList.remove('topicMatch'))
}
function fitMap(id='',initial=false,subset){
 if(!subset)clearTopic()
 const view=$('#spaceView'),b=branchOf(id)
 const points=(subset|| (b?[b.id,...b.nodes.map(n=>n[0])]:Object.keys(graph.pos))).map(k=>graph.pos[k])
 const bounds=[0,1].map(i=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))])
 const [[left,right],[top,bottom]]=bounds
 let z=Math.min(view.clientWidth/(right-left+200),view.clientHeight/(bottom-top+254),1.25)
 if(initial&&!id&&z<.62){fitMap((graph.branches.find(b=>b.id==='hub2')||graph.branches[0]).id,true);return}
 if(id&&view.clientWidth<600&&!subset)z=Math.max(z,.56)
 if(id&&view.clientWidth>=600)z*=.95
 camera={x:(left+right)/2,y:(top+bottom)/2+37,z,fit:id,subset}
 $('#jump').value=id
 moveCamera()
}
function zoomAt(factor,x=0,y=0){
 const old=camera.z
 camera.z=Math.max(Math.min(.1,old),Math.min(2.6,old*factor))
 camera.x+=x*(1/old-1/camera.z)
 camera.y+=y*(1/old-1/camera.z)
 delete camera.fit
 moveCamera()
}
function focusNode(id){
 clearTopic()
 returnSkill=id
 const [x,y]=graph.pos[id]
 camera={x,y,z:Math.max(camera.z,.9)}
 $('#jump').value=branchOf(id).id
 moveCamera()
}
function highlight(id){
 const current=sourceId||id
 const neighbors=new Set(current?related(current).map(n=>n[0]):[])
 for(const path of $$('#threads path:not(.spoke)')){
  path.classList.toggle('bright',path.dataset.from===current||path.dataset.to===current)
 }
 for(const obj of $$('.neuron'))obj.classList.toggle('connected',neighbors.has(obj.dataset.id))
}
function findSkill(){
 show('Find a skill','<label>Search by name or branch<input id="query" type="search" autocomplete="off"></label><div id="matches"></div>')
 const q=$('#query')
 function list(){
  const term=q.value.toLocaleLowerCase().trim()
  $('#matches').innerHTML=graph.branches.map(b=>b.nodes.filter(n=>(n[1]+' '+b.name).toLocaleLowerCase().includes(term)).map(n=>`<button data-result="${n[0]}"><span>${esc(n[1])}</span><small>${esc(b.name)}</small></button>`).join('')).join('')||'<p>No matching skills.</p>'
  $$('[data-result]').forEach(btn=>btn.onclick=()=>{
   const id=btn.dataset.result
   dlg.close()
   if(!editMode){openOrbitSkill(id);return}
   focusNode(id)
   const found=$('[data-id="'+id+'"]')
   found.focus({preventScroll:true})
   if(linkMode)connectNode(id)
   else if(!reduced.matches)found.querySelector('.gem').animate([{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:540})
  })
 }
 q.oninput=list;q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#matches button')?.click()}}
 list();q.focus()
}
function activate(id){
 const b=branchOf(id)
 if(!b)return
 if(editMode){
  if(linkMode){connectNode(id);return}
  if(b.id===id)branchForm(b);else skillForm(id)
 }else if(b.id===id)fitMap(id)
 else viewNode(id)
}
function gestures(view){
 const fingers=new Map()
 let drag=null,dist=0,middle=null,tapped=null
 const midpoint=()=>{
  const [a,b]=[...fingers.values()]
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
 }
 view.onpointerdown=e=>{
  if(e.button!==0||fingers.size>=2)return
  tapped=null
  const id=e.target.closest('[data-id]')?.dataset.id
  view.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2){
   if(drag?.snapshot&&drag.moved){graph=drag.snapshot;drag.nodes.forEach(el=>el.classList.remove('carried'));positionMap()}
   drag=null;middle=midpoint();dist=middle[2];return
  }
  drag={id,x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y}
  if(editMode&&id){
   drag.snapshot=structuredClone(graph)
   const b=branchOf(id)
   drag.ids=id===b.id?new Set([b.id,...b.nodes.map(n=>n[0])]):descendants(id)
   drag.nodes=$$('#objects button').filter(el=>drag.ids.has(el.dataset.id))
   drag.edges=$$('#threads path').filter(el=>drag.ids.has(el.dataset.from)||drag.ids.has(el.dataset.to))
  }
 }
 view.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2){
   const next=midpoint(),r=view.getBoundingClientRect()
   camera.x-=(next[0]-middle[0])/camera.z;camera.y-=(next[1]-middle[1])/camera.z
   zoomAt(next[2]/Math.max(1,dist),next[0]-r.left-r.width/2,next[1]-r.top-r.height/2)
   middle=next;dist=next[2];return
  }
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<5)return
  drag.moved=true
  delete camera.fit
  view.classList.add('moving')
  if(drag.snapshot){
   for(const el of drag.nodes){
    const id=el.dataset.id,[x,y]=drag.snapshot.pos[id]
    const left=x+dx/camera.z,top=y+dy/camera.z
    graph.pos[id]=[left,top]
    el.style.left=left+'px';el.style.top=top+'px'
    el.classList.add('carried')
   }
   for(const line of drag.edges)line.setAttribute('d',curveFor(line.dataset.from,line.dataset.to))
  }else{
   camera.x=drag.cx-dx/camera.z;camera.y=drag.cy-dy/camera.z
   moveCamera()
  }
 }
 view.onpointerup=view.onpointercancel=e=>{
  if(!fingers.delete(e.pointerId))return
  view.classList.remove('moving')
  if(!drag)return
  if(drag.moved&&drag.snapshot){
   drag.nodes.forEach(el=>el.classList.remove('carried'))
   if(findNode(drag.id))returnSkill=drag.id
   if(e.type==='pointercancel'){graph=drag.snapshot;positionMap()}
   else recordChange(drag.snapshot)
  }else if(!drag.moved&&drag.id&&e.type==='pointerup'){
   tapped=drag.id
  }
  drag=null
 }
 view.onclick=e=>{
  const id=e.detail===0?e.target.closest('[data-id]')?.dataset.id:tapped
  tapped=null
  if(id){soundEffect('open');activate(id)}
 }
 view.onwheel=e=>{
  e.preventDefault()
  const r=view.getBoundingClientRect()
  zoomAt(Math.exp(-Math.max(-180,Math.min(180,e.deltaY*(e.deltaMode?18:1)))*.002),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 }
 view.onkeydown=e=>{
  if(e.key==='Home')fitMap()
  else if(['+','=','-'].includes(e.key))zoomAt(e.key==='-'?.8:1.25)
  else if(e.key.startsWith('Arrow')){
   const d=90/camera.z
   camera.x+=e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0
   camera.y+=e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0
   delete camera.fit;moveCamera()
  }else return
  e.preventDefault()
 }
 view.onfocusin=e=>{const id=e.target.dataset.id;if(id&&e.target.matches(':focus-visible')){focusNode(id);highlight(id)}}
 view.onfocusout=()=>highlight(null)
 view.onpointerover=e=>{if(!drag&&e.pointerType==='mouse')highlight(e.target.closest('[data-skill]')?.dataset.id)}
 view.onpointerleave=()=>highlight(null)
}
function bindTree(){
 if(!editMode){bindOrbit();return}
 dispatchEvent(new Event('mapEditing'))
 const view=$('#spaceView')
 mapMarkup()
 if(!camera)fitMap(graph.branches[0].id,true);else{moveCamera();if(camera.fit)$('#jump').value=camera.fit}
 gestures(view)
 $('#searchMap').onclick=findSkill
 $('#jump').onchange=e=>fitMap(e.target.value)
 $('#plus').onclick=()=>zoomAt(1.25)
 $('#minus').onclick=()=>zoomAt(.8)
 $('#fit').onclick=()=>fitMap()
 $('#mode').onclick=()=>{editMode=!editMode;linkMode=false;sourceId=null;route()}
 editorControls()
 resizeWatcher?.disconnect()
 resizeWatcher=new ResizeObserver(()=>{
  if(!view.isConnected)return
  if('fit' in camera)fitMap(camera.fit,false,camera.subset);else moveCamera()
 })
 resizeWatcher.observe(view)
}

function viewNode(id){
 const b=branchOf(id),n=findNode(id)
 const linked=related(id)
 const initial=rankOf(id)
 let pending=initial
 show(b.name+' · '+b.title,`<div class="skillPanel" style="--accent:${b.color}"><div class="skillHead">${badge(n,initial)}<div><h2>${esc(n[1])}</h2><small>${ranks[initial]||'Not rated'}</small></div></div>
 <p>${esc(n[3])}</p><div class="quest"><strong>${n[4]?"✦ Practice quest":"✦ "+esc(b.name)}</strong><br>${esc(n[4])} ${n[5]?'<a href="'+esc(n[5])+'">Try it ↗</a>':''}</div>
 ${languageLabels[id]||id==='languages'?'<p>Language labels come from my CV. The five-point skill rating is an editable estimate.</p>':''}
 <h3>My level</h3><div class="levels">${['Unrated',...ranks].map((r,i)=>`<button data-rank="${i-1}" aria-pressed="${pending===i-1}">${i>1?(i-1)+' · ':''}${r}</button>`).join('')}</div>
 <p id="rankHint" aria-live="polite">${hints[pending]||'I haven’t assessed this skill yet.'}</p>
 <label>Practice notes<textarea rows="2" maxlength="1600" id="skillNote" placeholder="What did you try? What comes next?">${esc(localSkills[id]?.note||'')}</textarea></label>
 <button id="applySkill" class="blue">Save progress</button>
 <h3>${linked.length?"Connected skills":""}</h3><div class="actions">${linked.map(v=>`<button data-related="${v[0]}">${esc(v[1])} ↗</button>`).join('')}</div></div>`)
 $$('[data-rank]').forEach(btn=>btn.onclick=()=>{
  pending=Number(btn.dataset.rank)
  $$('[data-rank]').forEach(el=>el.setAttribute('aria-pressed',el===btn))
  $('#rankHint').textContent=hints[pending]||'I haven’t assessed this skill yet.'
  soundEffect('select')
 })
 $$('[data-related]').forEach(btn=>btn.onclick=()=>{
  if((pending!==initial||$('#skillNote').value!==(localSkills[id]?.note||''))&&!confirm('Leave this skill without saving your changes?'))return
  viewNode(btn.dataset.related)
 })
 $('#applySkill').onclick=()=>{
  localSkills[id]={level:pending,note:$('#skillNote').value}
  try{localStorage.setItem(storageKey,JSON.stringify(localSkills));storeOK=true}catch{storeOK=false}
  dlg.close()
  if(!editMode){
   openOrbitSkill(id,false)
   soundEffect(pending>Math.max(0,initial)?'unlock':'save')
   $('#orbitMessage').textContent=storeOK?n[1]+' · Progress saved in this browser.':'Storage unavailable. Changes last only in this tab.'
   return
  }
  mapMarkup();focusNode(id)
  const target=$('[data-skill="'+id+'"]')
  target.focus({preventScroll:true})
  const up=pending>Math.max(0,initial)
  soundEffect(up?'unlock':pending<initial?'down':'save')
  if(storeOK)$('#treeStatus').textContent=n[1]+' · '+(ranks[pending]||'Unrated')+' saved locally.'
  if(up&&!reduced.matches){
   const gem=target.querySelector('.gem')
   gem.animate([{transform:'scale(.8)'},{transform:'scale(1.27)',filter:'brightness(1.4)'},{transform:'scale(1)'}],{duration:570})
   for(let j=0;j<9;j++){
    const star=document.createElement('span'),a=j*Math.PI*2/9
    star.className='spark';star.textContent='✦';gem.append(star)
    star.animate([{opacity:1},{opacity:0,transform:'translate('+Math.sin(a)*67+'px,'+Math.cos(a)*67+'px) scale(.5)'}],{duration:780}).onfinish=()=>star.remove()
   }
  }
 }
}
