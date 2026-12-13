'use strict'
const siteProjects=window.projectCatalog||profile.projects
profile.projects=siteProjects
const projectKey=location.pathname
const projectImage=p=>p.image.startsWith('data:image/')?p.image:'./assets/media/'+p.image
function refreshProjects(){
 if(!['home','projects'].includes(document.body.dataset.view))return
 const id=location.hash.split('/')[1]
 main.innerHTML=document.body.dataset.view==='home'?home():project(id)
 if($('#model'))bindModel()
}
let projectDB
const projectsReady=new Promise(resolve=>{
 const open=indexedDB.open('aero-projects',1)
 open.onupgradeneeded=()=>open.result.createObjectStore('library')
 open.onerror=open.onblocked=()=>resolve()
 open.onsuccess=()=>{
  projectDB=open.result
  const get=projectDB.transaction('library').objectStore('library').get(projectKey)
  get.onerror=()=>resolve()
  get.onsuccess=()=>resolve(get.result)
 }
}).catch(()=>null).then(saved=>{
 if(saved?.length){profile.projects=saved;if(document.body.dataset.view)refreshProjects()}
})
function storeProjects(list){
 return new Promise((resolve,reject)=>{
  const tx=projectDB.transaction('library','readwrite')
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
  const db=tx.objectStore('library')
  if(list)db.put(list,projectKey)
  else db.delete(projectKey)
 })
}
let projectSession
async function projectEditor(){
 const editor=$('#editor')
 editor.textContent='Opening projects…'
 await projectsReady
 if(!editor.isConnected)return
 const selected=location.hash.split('/')[1]
 if(!projectSession?.dirty)projectSession=null
 const session=projectSession??={list:structuredClone(P.projects),index:Math.max(0,P.projects.findIndex(p=>p.id===selected)),dirty:false}
 const list=session.list
 let uploading=false
 editor.innerHTML=`<div class="projectTools"><label>Choose a project<select id="pickProject"></select></label>
 <button id="newProject">＋ New project</button><button id="earlierProject">Move up</button><button id="laterProject">Move down</button></div>
 <small>The first three projects appear on Home. All projects appear on the Projects tab.</small>
 <form id="projectForm"><div id="projectFields"></div>
 <div class="projectSave"><div class="actions"><button type="submit" class="blue" id="saveProjects">Save projects</button><button id="exportProjects" type="submit">Export for GitHub</button></div>
 <div id="projectMsg" role="status"></div></div></form>
 <p>Save previews your collection in this browser. Export includes all projects and uploaded images in <b>projects.js</b>. Replace that file at the site root and commit it. Upload local video files separately.</p>
 <div class="actions"><button id="resetProjects">Restore site projects</button><button id="deleteProject">Remove selected project</button></div>`
 const pick=$('#pickProject'),fields=$('#projectFields'),msg=$('#projectMsg')
 function dirty(){
  session.dirty=true;msg.textContent='Unsaved changes · Save before reloading.'
 }
 function controls(){
  pick.disabled=uploading
  for(const id of ['newProject','saveProjects','exportProjects','resetProjects'])$('#'+id).disabled=uploading
  $('#earlierProject').disabled=uploading||!session.index
  $('#laterProject').disabled=uploading||session.index===list.length-1
  $('#deleteProject').disabled=uploading||list.length===1
  fields.inert=uploading
 }
 function draw(){
  const p=list[session.index]
  pick.innerHTML=list.map((v,i)=>`<option value="${i}">${i+1}. ${esc(v.title||'Untitled project')}</option>`).join('')
  pick.value=session.index
  const field=(key,label,rows=0)=>{
   const value=Array.isArray(p[key])?p[key].join('\n'):p[key]
   return `<label>${label}${rows?`<textarea rows="${rows}" data-field="${key}">${esc(value)}</textarea>`:`<input data-field="${key}" value="${esc(value)}">`}</label>`
  }
  fields.innerHTML=`<div class="cols creatorCols"><section>
  ${field('title','Project title *')}${field('type','Category')}${field('context','Role, institution or date')}
  ${field('overview','Overview',4)}${field('method','Method',4)}${field('result','Results',4)}
  ${field('url','Project or repository URL (HTTPS)')}
  </section><section>
  <div class="glass projectSample"><img id="previewCover" alt="Project cover preview"><small id="previewType"></small><h3 id="previewTitle"></h3></div>
  <label>Choose cover image *<input type="file" id="chooseCover" accept="image/jpeg,image/webp,image/png,image/avif"></label>
  ${field('caption','Cover caption and alt text')}
  <label>Add gallery pictures<input id="extraPics" type="file" multiple accept="image/jpeg,image/webp,image/png,image/avif"></label>
  <div id="extraList"></div>
  ${field('specs','Specifications · one per line',3)}${field('diagram','System layout · one step per line',3)}
  <label>Interactive simulation<select data-field="demo"><option value="">None</option><option value="relay">4f relay</option><option value="ring">Ring resonator</option></select></label>
  <div id="videoList"></div><button id="addVideo" type="button">＋ Add video link</button>
  </section></div>`
  fields.querySelector('[data-field=demo]').value=p.demo||''
  const cap=fields.querySelector('[data-field=caption]')
  cap.value=p.caption??'AI-generated illustration'
  function preview(){
   if(p.image)$('#previewCover').src=projectImage(p)
   else $('#previewCover').removeAttribute('src')
   $('#previewCover').hidden=!p.image
   $('#previewType').textContent=p.type
   $('#previewTitle').textContent=p.title||'Untitled project'
   pick.selectedOptions[0].textContent=(session.index+1)+'. '+(p.title||'Untitled project')
  }
  preview()
  fields.querySelectorAll('[data-field]').forEach(el=>el.oninput=()=>{
   const k=el.dataset.field
   p[k]=Array.isArray(p[k])?el.value.split('\n').map(s=>s.trim()).filter(Boolean):el.value
   if(k==='title'||k==='type')preview()
   dirty()
  })
  function mediaList(){
   $('#extraList').innerHTML=(p.images||[]).map((im,i)=>`<div class="editPicture"><img src="${esc(im.src)}" alt=""><label>Caption ${i+1}<input value="${esc(im.caption)}"></label><button aria-label="Remove picture ${i+1}" type="button">×</button></div>`).join('')
   $$('#extraList .editPicture').forEach((row,i)=>{
    row.querySelector('input').oninput=e=>{p.images[i].caption=e.target.value;dirty()}
    row.querySelector('button').onclick=()=>{p.images.splice(i,1);dirty();mediaList()}
   })
   $('#videoList').innerHTML=p.videos.map((v,i)=>`<div class="editVideo"><label>Video ${i+1} title<input value="${esc(v.title)}"></label><label>HTTPS URL or ./assets/videos/ path<input value="${esc(v.src)}"></label><button type="button">Remove video</button></div>`).join('')
   $$('#videoList .editVideo').forEach((row,i)=>{
    const [title,src]=row.querySelectorAll('input')
    title.oninput=()=>{p.videos[i].title=title.value;dirty()}
    src.oninput=()=>{p.videos[i].src=src.value.trim();delete p.videos[i].poster;dirty()}
    row.querySelector('button').onclick=()=>{p.videos.splice(i,1);dirty();mediaList()}
   })
  }
  mediaList()
  $('#addVideo').onclick=()=>{p.videos.push({src:'',title:'Project demo'});dirty();mediaList();$$('#videoList input').at(-1).focus()}
  async function upload(input,cover){
   if(!input.files.length)return
   uploading=true;controls();msg.textContent='Preparing pictures…'
   try{
    const pictures=[]
    for(const f of input.files)pictures.push({src:await compressPhoto(f),caption:f.name.replace(/\.[^.]+$/,'')})
    if(!editor.isConnected)return
    if(cover){
     p.image=pictures[0].src
     p.caption=cap.value=p.title||pictures[0].caption
     preview()
    }else{(p.images??=[]).push(...pictures);mediaList()}
    dirty()
   }catch{msg.textContent='Could not read the image. Choose a JPEG, PNG, WebP or AVIF.'}
   finally{input.value='';uploading=false;controls()}
  }
  $('#chooseCover').onchange=e=>upload(e.target,true)
  $('#extraPics').onchange=e=>upload(e.target,false)
  controls()
 }
 draw()
 if(session.dirty)dirty()
 pick.onchange=()=>{session.index=Number(pick.value);draw()}
 $('#newProject').onclick=()=>{
  list.unshift({id:'p-'+crypto.randomUUID(),title:'',type:'',image:'',caption:'',specs:[],diagram:[],videos:[]})
  session.index=0;draw();dirty();fields.querySelector('input').focus()
 }
 function move(step){
  const [p]=list.splice(session.index,1)
  session.index+=step;list.splice(session.index,0,p);draw();dirty()
 }
 $('#earlierProject').onclick=()=>move(-1)
 $('#laterProject').onclick=()=>move(1)
 $('#deleteProject').onclick=()=>{
  if(!confirm('Remove this project from your draft collection?'))return
  list.splice(session.index,1);session.index=Math.max(0,session.index-1);draw();dirty()
 }
 $('#resetProjects').onclick=async()=>{
  if(!confirm('Discard all local project edits and restore the published collection?'))return
  try{await storeProjects(null)}catch{if(projectDB){msg.textContent='Could not clear local edits.';return}}
  P.projects=siteProjects;projectSession=null;refreshProjects()
  if(editor.isConnected)projectEditor()
 }
 $('#projectForm').onsubmit=async e=>{
  e.preventDefault()
  if(uploading)return
  for(const [i,p] of list.entries()){
   const issue=!p.title.trim()?'Enter a project title.':!p.image?'Choose a cover image.':p.url&&!/^https:\/\/[^\s/]+/i.test(p.url)?'Use an HTTPS project link.':p.videos.some(v=>! /^(https:\/\/[^\s/]+|\.\/assets\/videos\/.+)/i.test(v.src))?'Enter a video link or remove the empty video.':''
   if(issue){session.index=i;draw();msg.textContent=issue;inside.scrollTop=0;return}
  }
  const data=structuredClone(list)
  const publish=e.submitter?.id==='exportProjects'
  if(publish)exportCreator('projects.js','projectCatalog',data)
  P.projects=data;refreshProjects()
  msg.textContent='Saving…'
  uploading=true;controls()
  try{
   await storeProjects(data)
   session.dirty=false
   msg.textContent=publish?'Exported. Commit projects.js in the site root.':'Saved in this browser. Close Creator Mode to preview.'
  }catch{msg.textContent=publish?'Exported. Browser storage unavailable.':'Preview only. Export before closing to keep your work.'}
  finally{uploading=false;controls()}
 }
}
