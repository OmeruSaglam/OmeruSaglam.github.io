'use strict'
const historyMap=[],futureMap=[]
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
let returnSkill=null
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
function saveMap(){
 sourceId=null
 try{localStorage.setItem(treeKey,JSON.stringify(graph));storeOK=true}catch{storeOK=false}
 mapMarkup();moveCamera()
}
function recordChange(before){
 historyMap.push(before)
 if(historyMap.length>60)historyMap.shift()
 futureMap.length=0
 saveMap()
}
function updateMap(fn){
 const before=structuredClone(graph)
 fn()
 recordChange(before)
 dlg.close()
}
function swapMap(from,to){
 if(!from.length)return
 to.push(graph);graph=from.pop()
 saveMap();fitMap()
}
function connectNode(id){
 if(!findNode(id)){statusText('Choose a skill icon. Branch hubs are for moving and grouping.');return}
 if(!sourceId||sourceId===id){
  sourceId=sourceId?null:id
  highlight(sourceId)
  $$('[data-skill]').forEach(n=>n.classList.toggle('picked',n.dataset.id===sourceId))
  statusText();return
 }
 const a=sourceId,exists=graph.links.some(p=>p.includes(a)&&p.includes(id))
 updateMap(()=>{
  if(exists){
   graph.links=graph.links.filter(p=>!p.includes(a)||!p.includes(id))
   if(graph.parents[a]===id)setParent(a,null)
   if(graph.parents[id]===a)setParent(id,null)
  }else{
   graph.links.push([a,id])
   for(const key of [id,a])adoptSingle(key)
   returnSkill=graph.parents[a]===id?a:id
  }
 })
 linkMode=false;$('#link').setAttribute('aria-pressed','false')
 if(storeOK)statusText((exists?'Disconnected ':'Connected ')+findNode(a)[1]+' and '+findNode(id)[1]+'. Drag to arrange. Choose Connect for another pair.')
 soundEffect(exists?'down':'save')
}
function newID(){return 's'+crypto.randomUUID().replaceAll('-','')}
function freePoint(center,gap){
 for(let j=0;j<8000;j++){
  const r=gap*.69*Math.sqrt(j),a=j*2.39996
  const p=[Math.round(center[0]+Math.cos(a)*r),Math.round(center[1]+Math.sin(a)*r)]
  if(Object.values(graph.pos).every(([x,y])=>Math.hypot((x-p[0])*.84,y-p[1])>=gap))return p
 }
 return [center[0]+gap,center[1]]
}
function branchForm(b){
 const color=b?.color||palette[graph.branches.length%palette.length]
 show(b?'Edit branch':'New branch',`<form id="branchForm">
 <label>Branch name<input id="bname" required pattern=".*\\S.*" maxlength="28" value="${esc(b?.name)}"></label>
 <label>Short description<input id="subtitle" maxlength="110" value="${esc(b?.title)}"></label>
 <label>Branch color<input type="color" id="shade" value="${color}"></label>
 <div class="actions">${palette.map(c=>`<button type="button" class="swatch" aria-label="Color ${c}" style="background:${c}" data-shade="${c}"></button>`).join('')}</div>
 <div class="formEnd"><button class="blue">${b?'Save branch':'Create branch'}</button>
 ${b?'<button type="button" id="child">+ Add skill</button>':''}
 ${b&&graph.branches.length>1&&!b.nodes.length?'<button type="button" id="remove">Delete empty branch</button>':''}</div>
 ${b?.nodes.length?'<p>Move or remove all skills before deleting a branch.</p>':''}</form>`)
 $$('[data-shade]').forEach(el=>el.onclick=()=>$('#shade').value=el.dataset.shade)
 if($('#remove'))$('#remove').onclick=()=>{
  updateMap(()=>{graph.branches=graph.branches.filter(v=>v!==b);delete graph.pos[b.id]})
  fitMap()
 }
 const save=()=>{
  const branch=b||{id:newID(),nodes:[]}
  updateMap(()=>{
   branch.name=$('#bname').value.trim();branch.title=$('#subtitle').value.trim();branch.color=$('#shade').value
   if(!b){graph.pos[branch.id]=freePoint([camera.x,camera.y],370);graph.branches.push(branch)}
  })
  fitMap(branch.id)
  return branch
 }
 $('#branchForm').onsubmit=e=>{e.preventDefault();save()}
 if(b)$('#child').onclick=()=>{if($('#branchForm').reportValidity()){save();skillForm(null,b.id)}}
}
function skillForm(id,hub,parentId){
 const old=findNode(id)
 const active=branchOf(id)||branchOf(hub)||branchOf($('#jump').value)||graph.branches[0]
 let selected=old?.[2]||symbols.Star
 const chosen=new Set(id?related(id).map(n=>n[0]):parentId?[parentId]:[])
 const family=descendants(id)
 let parent=graph.parents[id]||parentId||''
 let explicit=!!parent
 const previousLevel=old?rankOf(id):-1
 show(old?'Edit skill':'New skill',`<form id="skillForm">
 <div class="skillFields"><label>Skill name<input required pattern=".*\\S.*" maxlength="42" id="sname" value="${esc(old?.[1])}"></label>
 <label>Branch<select id="skillBranch">${graph.branches.map(b=>`<option value="${b.id}" ${b===active?'selected':''}>${esc(b.name)}</option>`).join('')}</select></label></div>
 <div class="skillFields"><label>Parent skill<select id="parentSkill"></select></label>
 <label>Topic in the 3D view<select id="topicChoice"></select></label></div>
 <small id="parentHint"></small>
 <label>My level<select id="editLevel">${['Unrated',...ranks].map((r,i)=>`<option value="${i-1}" ${previousLevel===i-1?'selected':''}>${r}</option>`).join('')}</select></label>
 <strong>Icon</strong><div class="iconGrid">${Object.entries(symbols).map(([name,d])=>`<button type="button" aria-label="${esc(name)}" title="${esc(name)}" data-path="${esc(d)}" aria-pressed="${selected===d}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(d)}"/></svg></button>`).join('')}</div>
 <label>Description<textarea id="desc" rows="2" maxlength="1500">${esc(old?.[3])}</textarea></label>
 <label>Practice quest<textarea id="challenge" rows="2" maxlength="800">${esc(old?.[4])}</textarea></label>
 <label>Optional link<input id="resource" placeholder="#projects or https://…" pattern="(https://|#).+" value="${esc(old?.[5])}"></label>
 <details><summary>Connected skills · <span id="linkCount">${chosen.size}</span></summary>
 ${graph.branches.map(b=>`<h3>${esc(b.name)}</h3><div class="choices">${b.nodes.filter(n=>n[0]!==id).map(n=>`<label><input type="checkbox" value="${n[0]}" ${chosen.has(n[0])?'checked':''}>${esc(n[1])}</label>`).join('')}</div>`).join('')}</details>
 <div class="formEnd"><button class="blue">${old?'Save skill':'Create skill'}</button>${old?'<button type="button" id="subSkill">+ Add subskill</button><button type="button" id="remove">Delete skill</button>':''}</div></form>`)
 const parentBox=$('#parentSkill'),topicBox=$('#topicChoice')
 function topics(){
  const b=branchOf($('#skillBranch').value),topics=topicList(b)
  const fixed=!!id&&topics.some(t=>t.parent===id)
  const options=b.nodes.filter(n=>!family.has(n[0]))
  if(fixed||!options.some(n=>n[0]===parent))parent=''
  if(!fixed&&!explicit&&!parent&&chosen.size===1&&(!old||customSkill(id))){
   parent=options.find(n=>chosen.has(n[0]))?.[0]||''
  }
  parentBox.innerHTML='<option value="">Directly under topic</option>'+options.map(n=>`<option value="${n[0]}">${esc(n[1])}</option>`).join('')
  parentBox.value=parent;parentBox.disabled=fixed
  const key=topicFor(b,parent||id)
  topicBox.innerHTML=topics.map(t=>`<option value="${t.key}">${esc(t.label)}</option>`).join('')
  topicBox.value=key;topicBox.disabled=fixed||!!parent
  $('#parentHint').textContent=parent?'Follows '+findNode(parent)[1]+' in the map. Other connections are additional links.':fixed?'This skill represents a topic.':'Choose a parent to nest this skill, or select a topic.'
  $$('.choices input').forEach(el=>{el.checked=chosen.has(el.value);el.disabled=el.value===parent&&explicit})
  $('#linkCount').textContent=chosen.size
 }
 topics()
 parentBox.onchange=()=>{
  chosen.delete(parent);parent=parentBox.value;explicit=true
  if(parent)chosen.add(parent)
  topics()
 }
 topicBox.onchange=()=>{explicit=true}
 $('#skillBranch').onchange=()=>{chosen.delete(parent);parent='';explicit=false;topics()}
 if(old)$('#subSkill').onclick=()=>skillForm(null,active.id,id)
 $$('[data-path]').forEach(el=>el.onclick=()=>{
  selected=el.dataset.path
  $$('[data-path]').forEach(s=>s.setAttribute('aria-pressed',s===el))
 })
 $$('.choices input').forEach(el=>el.onchange=()=>{
  if(el.checked)chosen.add(el.value);else chosen.delete(el.value)
  if(!explicit){
   if(!chosen.has(parent))parent=''
   if(!old&&chosen.size===1&&el.checked)$('#skillBranch').value=branchOf(el.value).id
   topics()
  }
  else $('#linkCount').textContent=chosen.size
 })
 if(old)$('#remove').onclick=()=>{
  if(!confirm('Remove '+old[1]+' and its connections from this map?'))return
  updateMap(()=>{
   active.nodes=active.nodes.filter(n=>n!==old)
   graph.links=graph.links.filter(pair=>!pair.includes(id));delete graph.pos[id]
   delete graph.parents[id];delete graph.topicAssignments?.[id]
   for(const key in graph.parents)if(graph.parents[key]===id)delete graph.parents[key]
  })
 }
 $('#skillForm').onsubmit=e=>{
  e.preventDefault()
  const dest=branchOf($('#skillBranch').value),key=id||newID()
  const node=[key,$('#sname').value.trim(),selected,$('#desc').value.trim(),$('#challenge').value.trim(),$('#resource').value.trim()]
  updateMap(()=>{
   if(old&&dest===active)active.nodes[active.nodes.indexOf(old)]=node
   else{
    if(old){
     active.nodes=active.nodes.filter(n=>n!==old)
     for(const child in graph.parents)if(graph.parents[child]===id)delete graph.parents[child]
    }
    dest.nodes.push(node)
   }
   graph.topicAssignments??={}
   graph.topicAssignments[key]=$('#topicChoice').value
   if(!old||dest!==active)graph.pos[key]=freePoint(graph.pos[dest.id],185)
   graph.links=graph.links.filter(pair=>!pair.includes(key))
   for(const other of chosen)graph.links.push([key,other])
   setParent(key,parent)
   for(const child in graph.parents)if(graph.parents[child]===key&&!chosen.has(child))delete graph.parents[child]
   const level=Number($('#editLevel').value)
   if(level!==previousLevel){
    localSkills[key]={...localSkills[key],level}
    try{localStorage.setItem(storageKey,JSON.stringify(localSkills))}catch{storeOK=false}
   }
   returnSkill=key
  })
  focusNode(key);soundEffect('save')
 }
}
function editorControls(){
 $('#addBranch').onclick=()=>branchForm()
 $('#addNode').onclick=()=>{skillForm();if($('#topicJump').value)$('#topicChoice').value=$('#topicJump').value.split('/')[1]}
 $('#link').onclick=()=>{linkMode=!linkMode;sourceId=null;mapMarkup()}
 $('#undo').onclick=()=>swapMap(historyMap,futureMap)
 $('#redo').onclick=()=>swapMap(futureMap,historyMap)
 $('#publishLevels').onclick=()=>{
  const levels=Object.fromEntries(allNodes().map(n=>[n[0],rankOf(n[0])]).filter(pair=>pair[1]>=0))
  const link=document.createElement('a')
  link.download='progress.js'
  const text='const publicLevels = '+JSON.stringify(levels,null,2)+';\nconst publicMap = '+JSON.stringify(graph,null,2)+';\n'
  link.href=URL.createObjectURL(new Blob([text],{type:'text/javascript'}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  show('Publish your map','<p>Replace <strong>progress.js</strong> in your portfolio folder with the downloaded file and commit it to GitHub Pages. It includes all branches, skills, layouts, links and levels. Your practice notes stay in this browser.</p>')
 }
}
