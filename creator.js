'use strict'
const omerKey='omer:'+location.pathname
let omerPrefs=window.omerSettings
try{omerPrefs=JSON.parse(localStorage.getItem(omerKey))||omerPrefs}catch{}
function exportCreator(filename,name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['window.'+name+'=',JSON.stringify(data),'\n'],{type:'text/javascript'}))
 a.download=filename;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function omerEditor(){
 let draft=structuredClone(omerPrefs)
 const groups={...pages}
 for(const p of P.projects)groups['projects/'+p.id]='Project · '+p.title
 P.timeline.forEach((v,i)=>groups['timeline/'+i]='Experience · '+v[1])
 const current=Object.hasOwn(groups,location.hash.slice(1))?location.hash.slice(1):'home'
 $('#editor').innerHTML=`<div class="cols creatorCols">
 <section class="glass"><h2>Mini Ömer</h2>
 <label>Where he speaks<select id="speechTab">${Object.entries(groups).map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join('')}</select></label>
 <div id="speeches"></div><button id="plusSpeech">＋ Add sentence</button>
 <p>He cycles through these messages on each visit. Leave the list empty for silence.</p></section>
 <section><div class="petSample"><div id="quote"></div><i></i></div>
 <label>Automatic experiments<select id="frequency">${[0,5,10,20,30,60,120,300].map(n=>`<option value="${n}">${n?'Wait '+(n<60?n+' seconds':n/60+' min')+' between scenes':'Manual only'}</option>`).join('')}</select></label>
 <p>Walking can delay a scene. Tapping still works with automatic experiments off. Reduced motion pauses autoplay.</p>
 <div class="actions"><button id="savePet" class="blue">Save settings</button><button id="exportPet">Export for GitHub</button><button id="resetPet">Use site settings</button></div>
 <p role="status" id="petStatus">Export and replace omer-settings.js in the site root to publish.</p></section></div>`
 const select=$('#speechTab'),freq=$('#frequency'),msg=$('#petStatus')
 select.value=current;freq.value=draft.interval
 function paint(){
  const lines=draft.lines[select.value]??=[]
  $('#speeches').innerHTML=lines.map((l,i)=>`<div class="oneLine"><textarea rows="2" aria-label="Message ${i+1}" maxlength="180">${esc(l)}</textarea><button type="button" aria-label="Remove message ${i+1}">×</button></div>`).join('')
  $('#quote').textContent=lines[0]||'…'
  $$('#speeches textarea').forEach((el,i)=>{
   el.onfocus=()=>$('#quote').textContent=el.value||'…'
   el.oninput=()=>{lines[i]=el.value;el.onfocus();msg.textContent='Unsaved changes'}
   el.nextElementSibling.onclick=()=>{lines.splice(i,1);paint();msg.textContent='Unsaved changes'}
  })
 }
 select.onchange=paint;paint()
 freq.onchange=()=>{draft.interval=Number(freq.value);msg.textContent='Unsaved changes'}
 $('#plusSpeech').onclick=()=>{draft.lines[select.value].push('');paint();$$('#speeches textarea').at(-1).focus()}
 function apply(){
  omerPrefs=structuredClone(draft)
  for(const k in omerPrefs.lines)omerPrefs.lines[k]=omerPrefs.lines[k].map(t=>t.trim()).filter(Boolean)
  try{localStorage.setItem(omerKey,JSON.stringify(omerPrefs));msg.textContent='Saved in this browser. Close Creator Mode to hear from Ömer.'}
  catch{msg.textContent='Storage unavailable. Export before leaving.'}
  dispatchEvent(new Event('omerChange'))
 }
 $('#resetPet').onclick=()=>{
  if(!confirm('Discard local Mini Ömer settings and load the site version?'))return
  try{localStorage.removeItem(omerKey)}catch{}
  omerPrefs=window.omerSettings;dispatchEvent(new Event('omerChange'));omerEditor()
 }
 $('#savePet').onclick=apply
 $('#exportPet').onclick=()=>{apply();exportCreator('omer-settings.js','omerSettings',omerPrefs);msg.textContent='Replace omer-settings.js in the site root and commit it.'}
}

let album,albumReady,photoDB,albumError
function photoStore(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('aero-gallery',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('albums')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{photoDB=req.result;const r=photoDB.transaction('albums').objectStore('albums').get(location.pathname)
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)}
 })
}
function loadAlbum(){
 if(!albumReady)albumReady=Promise.all([photoStore().catch(()=>null),new Promise(resolve=>{
  const script=document.createElement('script')
  script.src='./photos.js';script.onload=script.onerror=()=>resolve(window.photoAlbum)
  document.head.append(script)
 })]).then(([localCopy,published])=>{
  if(!Array.isArray(published)&&!localCopy){albumError=true;return}
  album=localCopy??published
  refreshPhotos()
 })
 return albumReady
}
function refreshPhotos(){
 if(document.body.dataset.view==='photos')main.innerHTML=photos()
}
function photos(){
 if(albumError)return '<h1>Photos</h1><p>Could not load photos.js. Reload to try again.</p>'
 if(!album){loadAlbum();return '<h1>Photos</h1><p>Opening gallery…</p>'}
 return `<div class="row"><h1>Photos</h1><button data-album>${icon('photos')} Add photos</button></div>`+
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
 if(e.target.closest('[data-album]'))studio('photos')
 const b=e.target.closest('[data-photo]')
 if(b)lightbox(Number(b.dataset.photo))
})
async function compressPhoto(file){
 if(!/^image\/(jpeg|png|webp|avif)$/i.test(file.type))throw Error()
 const img=await createImageBitmap(file)
 const scale=Math.min(1,1800/Math.max(img.width,img.height)),canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
 return canvas.toDataURL('image/webp',.86)
}
async function photoEditor(){
 const editor=$('#editor')
 editor.textContent='Opening gallery…'
 await loadAlbum()
 if(!editor.isConnected)return
 if(albumError){editor.textContent='Could not read photos.js. Reload the page before editing.';return}
 let list=structuredClone(album),index=0
 editor.innerHTML=`<div class="cols creatorCols"><section>
 <label id="photoDrop">＋ Choose photos or drop them here<input id="photoInput" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif"></label>
 <small>JPEG, PNG, WebP or AVIF · Optimized to 1800 px</small>
 <div id="thumbnails"></div></section><section id="photoDetails"></section></div>
 <div class="actions"><button id="saveAlbum" class="blue">Save album</button><button id="downloadAlbum">Export for GitHub</button><button id="resetPhotos">Use site album</button></div>
 <p role="status" id="albumMsg"></p>
 <p>Save to preview in this browser. Export includes all pictures and descriptions in one photos.js file. Replace that file at the site root and commit to publish.</p>`
 const msg=$('#albumMsg'),input=$('#photoInput'),drop=$('#photoDrop')
 function draw(){
  const selected=list[index]
  $('#thumbnails').innerHTML=list.map((p,i)=>`<button data-index="${i}" aria-pressed="${i===index}" aria-label="Edit photo ${i+1}"><img src="${esc(p.src)}" alt=""></button>`).join('')
  $$('#thumbnails button').forEach((b,i)=>b.onclick=()=>{index=i;draw()})
  $('#photoDetails').innerHTML=selected?`<img class="photoSample" src="${esc(selected.src)}" alt="">
  <label>Photo title<input id="photoTitle" maxlength="120" value="${esc(selected.title)}"></label>
  <label>Description<textarea id="photoText" rows="4" placeholder="What were you working on here?">${esc(selected.description)}</textarea></label>
  <div class="actions"><button id="earlier" ${index?'':'disabled'}>← Earlier</button><button id="later" ${index===list.length-1?'disabled':''}>Later →</button><button id="removePhoto">Remove</button></div>`:'<p>Choose your first picture to add a title and description.</p>'
  if(!selected)return
  $('#photoTitle').oninput=e=>{selected.title=e.target.value;msg.textContent='Unsaved changes'}
  $('#photoText').oninput=e=>{selected.description=e.target.value;msg.textContent='Unsaved changes'}
  function shift(n){list.splice(index,1);index+=n;list.splice(index,0,selected);draw();msg.textContent='Unsaved changes'}
  $('#earlier').onclick=()=>shift(-1);$('#later').onclick=()=>shift(1)
  $('#removePhoto').onclick=()=>{list.splice(index,1);index=Math.max(0,index-1);draw();msg.textContent='Removed from draft. Save to apply.'}
 }
 draw()
 async function add(files){
  if(input.disabled)return
  input.disabled=$('#saveAlbum').disabled=$('#downloadAlbum').disabled=true
  msg.textContent='Optimizing photos…'
  const batch=[];let failed=0
  for(const f of files){
   try{batch.push({src:await compressPhoto(f),title:f.name.replace(/\.[^.]*$/,'').replace(/[_-]/g,' '),description:''})}
   catch{failed++}
  }
  if(!editor.isConnected)return
  list.unshift(...batch);index=0;draw()
  msg.textContent=batch.length+' added to draft.'+(failed?' Could not read '+failed+' file(s).':'')
  input.value='';input.disabled=$('#saveAlbum').disabled=$('#downloadAlbum').disabled=false
 }
 input.onchange=()=>add([...input.files])
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
 drop.ondragleave=()=>drop.classList.remove('over')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');add([...e.dataTransfer.files])}
 function save(download){
  album=list.map((p,i)=>({...p,title:p.title.trim()||'Photo '+(i+1)}))
  refreshPhotos()
  if(download)exportCreator('photos.js','photoAlbum',album)
  msg.textContent='Saving…'
  const fail=()=>msg.textContent='Browser storage unavailable. Export to keep your photos.'
  try{
   const tx=photoDB.transaction('albums','readwrite')
   tx.objectStore('albums').put(album,location.pathname)
   tx.oncomplete=()=>msg.textContent=download?'Album exported. Commit photos.js to publish.':'Album saved in this browser.'
   tx.onabort=fail
  }catch{fail()}
 }
 $('#resetPhotos').onclick=()=>{
  if(input.disabled||!Array.isArray(window.photoAlbum)||!confirm('Discard local photos and captions and load the site album? Export first to keep a copy.'))return
  function restore(){album=window.photoAlbum;refreshPhotos();if(editor.isConnected)photoEditor()}
  if(!photoDB)return restore()
  const tx=photoDB.transaction('albums','readwrite')
  tx.objectStore('albums').delete(location.pathname)
  tx.oncomplete=restore
  tx.onabort=()=>msg.textContent='Could not clear the local copy.'
 }
 $('#saveAlbum').onclick=()=>save(false)
 $('#downloadAlbum').onclick=()=>save(true)
}
