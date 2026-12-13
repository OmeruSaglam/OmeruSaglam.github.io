'use strict'
let demoUrl='',draft={title:'',tags:'',body:''},saved=false
const draftKey='aero-journal-v1:'+location.pathname
try{draft=JSON.parse(localStorage.getItem(draftKey))||draft}catch{}
function releaseDemo(){if(demoUrl)URL.revokeObjectURL(demoUrl);demoUrl=''}
function studio(mode='video'){
 releaseDemo()
 show('Creator Mode',`<div class="actions"><button id="projectTab" class="${mode==='projects'?'blue':''}">Projects</button><button id="vtab" class="${mode==='video'?'blue':''}">Video studio</button><button id="ptab" class="${mode==='post'?'blue':''}">Journal composer</button><button id="photosTab" class="${mode==='photos'?'blue':''}">Photos</button><button id="omerTab" class="${mode==='omer'?'blue':''}">Mini Ömer</button><button id="ttab">Skill tree editor</button></div><p>Private preview in this browser. Publishing requires a GitHub commit.</p><div id="editor"></div>`,true)
 $('#ttab').onclick=()=>{dlg.close();editMode=true;linkMode=false;sourceId=null;if(location.hash==='#skills')route();else location.hash='skills'}
 $('#projectTab').onclick=()=>studio('projects')
 $('#vtab').onclick=()=>studio()
 $('#ptab').onclick=()=>studio('post')
 $('#photosTab').onclick=()=>studio('photos')
 $('#omerTab').onclick=()=>studio('omer')
 ;({projects:projectEditor,video:videoEditor,post:postEditor,photos:photoEditor,omer:omerEditor})[mode]()
}
$('#studio').onclick=()=>studio()
addEventListener('keydown',e=>{if(e.altKey&&e.code==='KeyS'){e.preventDefault();if(dlg.open)dlg.close();else studio()}})
function safeName(name){return name.replace(/[^a-zA-Z0-9._-]/g,'-')}
function videoEditor(){
 $('#editor').innerHTML=`<div class="cols"><div><label>Project<select id="choose">${P.projects.map(p=>`<option value="${p.id}">${esc(p.title)}</option>`).join('')}</select></label>
 <label id="drop">Drop an MP4 or WebM here<input id="picker" type="file" accept=".mp4,.webm"></label>
 <label>Or paste a public video URL<input id="url" type="url" placeholder="https://"></label><small>YouTube, Vimeo, GitHub raw or direct HTTPS media</small>
 <label>Demo title<input id="vtitle" maxlength="160"></label></div>
 <div><div id="player"></div><label>Video JSON<textarea id="snippet" rows="5" readonly></textarea></label><button id="copy">Copy JSON</button><p id="steps" role="status">Select a video to generate publishing instructions.</p></div></div>`
 let src='',move=''
 function update(play=false){
  const title=$('#vtitle').value.trim()||'Project demo'
  if(play)$('#player').innerHTML=src?media(demoUrl||src,title):''
  $('#snippet').value=src?JSON.stringify({title,src},null,2):''
  $('#steps').textContent=src?move+' In Creator Mode → Projects, select '+$('#choose').selectedOptions[0].textContent+' and add a video using the title and source above. Export projects.js and commit it with any local clip.':'Choose an MP4, WebM or HTTPS URL.'
 }
 function pick(f){
  if(!f)return
  if(!/\.(mp4|webm)$/i.test(f.name)){ $('#steps').textContent='Unsupported file. Choose MP4 or WebM.';return }
  releaseDemo();demoUrl=URL.createObjectURL(f);src='./assets/videos/'+safeName(f.name)
  move='Copy the clip to '+src+'.'+(f.size>25*1024*1024?' This exceeds the 25 MiB GitHub browser upload limit.':'')
  $('#url').value='';$('#vtitle').value=f.name.replace(/\.[^.]+$/,'');update(true)
 }
 $('#picker').onchange=e=>pick(e.target.files[0])
 const drop=$('#drop')
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
 drop.ondragleave=()=>drop.classList.remove('over')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');pick(e.dataTransfer.files[0])}
 $('#url').oninput=e=>{
  releaseDemo();$('#picker').value='';move=''
  src=e.target.value.trim().replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(blob|raw)\//,'https://raw.githubusercontent.com/$1/')
  if(!/^https:\/\/[^/]+\//i.test(src))src=''
  update(true)
 }
 $('#choose').onchange=()=>update();$('#vtitle').oninput=()=>update()
 $('#copy').onclick=async e=>{
  if(!src)return
  try{await navigator.clipboard.writeText($('#snippet').value);e.target.textContent='Copied';setTimeout(()=>e.target.textContent='Copy JSON',1200)}
  catch{$('#snippet').select();$('#steps').textContent='Press Ctrl+C or Command+C to copy.'}
 }
}
function postEditor(){
 $('#editor').innerHTML=`<div class="cols"><div><label>Article title<input id="title" value="${esc(draft.title)}"></label><label>Tags, separated by commas<input id="tags" value="${esc(draft.tags)}"></label>
 <label>Markdown<textarea id="body" rows="11">${esc(draft.body)}</textarea></label>
 <small>Use ## headings, **bold**, lists, links and $$n₁ sin θ₁ = n₂ sin θ₂$$ on its own line. Use Unicode for math symbols.</small>
 <label>Attach images or videos<input id="attach" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"></label>
 </div><div><h3>Live preview</h3><div class="glass markdown" id="preview"></div></div></div>
 <div class="actions"><button id="save">Save draft</button><button id="export" class="blue">Export Post for GitHub</button></div>
 <p role="status" id="notice"></p><p>Drafts store text and paths locally. Reselect media after a reload for preview. Keep the original media files. Export replaces posts.json with the existing journal entries plus this article. Use the latest deployed site before editing.</p><div id="paths"></div>`
 const body=$('#body'),msg=$('#notice')
 function edit(){
  draft={title:$('#title').value,tags:$('#tags').value,body:body.value}
  $('#preview').innerHTML='<h2>'+esc(draft.title)+'</h2>'+markdown(draft.body)
  const paths=[...draft.body.matchAll(/\]\((\.\/assets\/(?:videos|media)\/[^)]+)\)/g)].map(m=>m[1])
  $('#paths').textContent=paths.length?'Commit these files with posts.json — '+[...new Set(paths)].join(', '):''
 }
 function save(){
  try{localStorage.setItem(draftKey,JSON.stringify(draft));msg.textContent='Draft saved in this browser.'}
  catch{msg.textContent='Local storage unavailable. Export your writing before closing.'}
 }
 for(const id of ['title','tags','body'])$('#'+id).oninput=()=>{edit();msg.textContent='Changes pending. Save your draft before leaving.'}
 $('#save').onclick=save
 $('#attach').onchange=e=>{
  for(const f of e.target.files){
   if(!/\.(png|jpe?g|webp|gif|mp4|webm)$/i.test(f.name))continue
   const vid=/\.(mp4|webm)$/i.test(f.name)
   const path='./assets/'+(vid?'videos/':'media/')+safeName(f.name)
   if(files.has(path))URL.revokeObjectURL(files.get(path))
   files.set(path,URL.createObjectURL(f))
   if(!body.value.includes(']('+path+')'))body.setRangeText('\n\n!['+(vid?'video:':'')+safeName(f.name)+']('+path+')\n\n',body.selectionStart,body.selectionEnd,'end')
  }
  edit();save();e.target.value=''
 }
 $('#export').onclick=async()=>{
  await ready
  const p={title:draft.title.trim(),tags:draft.tags.split(',').map(t=>t.trim()).filter(Boolean),body:draft.body.trim()}
  if(!p.title||!p.body){msg.textContent='Enter a title and article text first.';return}
  if(loadError){msg.textContent='Could not load posts.json. Check the file before exporting to protect previous posts.';return}
  if(P.articles.some(a=>a.title===p.title)){msg.textContent='Choose a title distinct from the built-in articles.';return}
  if(posts.some(a=>a.title===p.title)&&!confirm('Replace the article with this title in the export?'))return
  posts=[p,...posts.filter(a=>a.title!==p.title)]
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(posts,null,2)],{type:'application/json'}))
  a.download='posts.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  save()
  msg.textContent='Commit posts.json at the site root with all linked files.'+(local?' Offline export only includes posts created in this tab. Merge with any existing posts.json before committing.':'')
  tag='All'
  if(location.hash==='#journal')main.innerHTML=journal()
 }
 edit()
 if(local)msg.textContent='Offline mode. Open the hosted site to include existing posts.json entries in your export.'
}
