'use strict'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const canvas=document.getElementById('rays'),ctx=canvas.getContext('2d')
let w,h,dpr,frame=0,last=0,px=0,py=0,vx=0,vy=0,tx=0,ty=0,visible=false,fade=0
function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
function sizeCanvas(){
 w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio,1.5)
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
 redraw()
}
function line(c,a,b,x,y,color,width=1){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function paint(now){
 frame=0
 const dt=Math.min(.035,(now-last)/1000);last=now
 vx=(vx+(tx-px)*400*dt)*Math.exp(-23*dt)
 vy=(vy+(ty-py)*400*dt)*Math.exp(-23*dt)
 px+=vx*dt;py+=vy*dt
 fade+=((visible?1:0)-fade)*Math.min(1,dt*11)
 ctx.clearRect(0,0,w,h)
 if(document.body.classList.contains('hud')){
  ctx.save()
  const a=w*.62,b=h*.39
  ctx.setLineDash([6,6])
  for(let i=0;i<9;i++){
   const k=i-4
   line(ctx,0,b+k*45,a,b+k*9,'#00619b65')
   line(ctx,a,b+k*9,w,b-k*65,'#00619b85')
  }
  ctx.setLineDash([])
  ctx.strokeStyle='#00689c99'
  for(let r=25;r<140;r+=36){ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.stroke()}
  ctx.restore()
 }
 if(fade>.015&&!reduced.matches){
  ctx.save();ctx.translate(px,py);ctx.globalAlpha=fade*.78
  ctx.rotate(Math.atan2(py-h*.5,px-w*.5))
  const g=ctx.createLinearGradient(-170,0,0,0)
  g.addColorStop(0,'#fff0');g.addColorStop(1,'#fff')
  line(ctx,-170,0,0,0,g,2)
  // Snell deflection at one interface, with angular separation exaggerated for visibility.
  const i=.75,base=Math.asin(Math.sin(i)/1.52)
  ;['#ff4949','#58ff97','#286aff'].forEach((col,k)=>{
   const angle=(Math.asin(Math.sin(i)/(1.505+k*.015))-base)*11
   const c=ctx.createLinearGradient(0,0,134,0);c.addColorStop(0,col);c.addColorStop(1,col+'00')
   for(let j=-2;j<=2;j++)line(ctx,0,j*1.25,134,Math.tan(angle)*134-j*3,c,1)
  })
  const halo=ctx.createRadialGradient(0,0,0,0,0,21)
  halo.addColorStop(0,'white');halo.addColorStop(1,'#ffffff00')
  ctx.fillStyle=halo;ctx.fillRect(-21,-21,42,42);ctx.restore()
 }
 if(!reduced.matches&&(Math.abs(fade-Number(visible))>.015||(visible&&Math.hypot(tx-px,ty-py,vx,vy)>.3)))redraw()
}
addEventListener('resize',sizeCanvas);sizeCanvas()
addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType==='touch')return
 tx=e.clientX;ty=e.clientY
 if(!visible){px=tx;py=ty;vx=0;vy=0}
 visible=true;redraw()
})
document.documentElement.addEventListener('pointerleave',()=>{visible=false;redraw()})
reduced.onchange=redraw
function lab(){
 return `<h1>Optical Lab</h1><div class="cols"><section class="glass"><canvas id="bench" width="1000" height="700" aria-label="Ray diagram across a flat boundary"></canvas><h3 id="result" aria-live="polite"></h3><span id="critical"></span></section><aside class="glass"><h2>Snell’s law</h2><p>Change the angle or either refractive index. Angles are measured from the dashed normal.</p>${['Incident angle θ₁','Upper medium n₁','Lower medium n₂'].map((l,i)=>`<label>${l} <output></output><input type="range" min="${i?1:0}" max="${i?2.5:89}" step="${i?.01:1}" value="${[36,1.5,1][i]}"></label>`).join('')}<div class="actions"><button id="tir">Glass → air · 50°</button><button id="reset">Reset</button></div><p>n₁ sin θ₁ = n₂ sin θ₂</p><small>Geometric optics · ideal flat interface · ray brightness is schematic.</small></aside></div>`
}
function bindLab(){
 const inputs=$$('main input'),c=$('#bench').getContext('2d')
 function draw(){
  const [a,n,m]=inputs.map(el=>Number(el.value)),rad=Math.PI/180
  $$('output').forEach((o,j)=>o.textContent=j?[a,n,m][j].toFixed(2):a+'°')
  const s=n/m*Math.sin(a*rad),tir=s>1+1e-10,t=Math.asin(Math.min(1,s))
  c.fillStyle='#063759';c.fillRect(0,0,1000,700)
  c.fillStyle='#087a9a';c.fillRect(0,350,1000,350)
  c.setLineDash([10,10]);line(c,500,0,500,700,'#fff9',2);c.setLineDash([])
  line(c,0,350,1000,350,'white',2)
  function ray(angle,sign,color,incoming){
   let x=Math.sin(angle),y=sign*Math.cos(angle)
   line(c,500,350,500+x*700,350+y*700,color,5)
   c.save();c.translate(500+x*210,350+y*210);c.rotate(Math.atan2(y,x)+(incoming?Math.PI:0))
   c.fillStyle=color;c.beginPath();c.moveTo(16,0);c.lineTo(-14,-10);c.lineTo(-14,10);c.fill();c.restore()
  }
  if(n!==m)ray(a*rad,-1,'#ffb858')
  ray(-a*rad,-1,'#fbff8f',true)
  if(!tir)ray(t,1,'#7affef')
  c.fillStyle='white';c.font='28px Segoe UI'
  c.fillText('n₁ = '+n.toFixed(2),30,50);c.fillText('n₂ = '+m.toFixed(2),30,660)
  c.fillStyle='#fbff8f';c.fillText('Incident',30,100)
  if(n!==m){c.fillStyle='#ffb858';c.fillText('Reflected',820,50)}
  if(!tir){c.fillStyle='#7affef';c.fillText('Transmitted',790,660)}
  $('#result').textContent=tir?'Total internal reflection':'Refraction angle θ₂ = '+(t/rad).toFixed(2)+'°'
  $('#critical').textContent=n>m?'Critical angle = '+(Math.asin(m/n)/rad).toFixed(2)+'°':'No critical angle for this direction.'
 }
 inputs.forEach(i=>i.oninput=draw)
 function set(a){inputs.forEach((v,i)=>v.value=[a,1.5,1][i]);draw()}
 $('#tir').onclick=()=>set(50);$('#reset').onclick=()=>set(36);draw()
}

function interactiveDemo(type){
 const ring=type==='ring'
 return `<canvas id="model" data-kind="${type}" width="800" height="420" aria-label="${ring?'Resonance linewidth':'Inverting optical relay'}"></canvas>
 <label>${ring?'Loaded Q':'Object height'} <output></output><input type="range" min="${ring?4500:-60}" max="${ring?9400:60}" step="${ring?100:1}" value="${ring?4500:40}"></label>`
}
function bindModel(){
 const c=$('#model').getContext('2d'),input=$('.stage input'),ring=$('#model').dataset.kind==='ring'
 function draw(){
  const v=+input.value
  c.fillStyle='#063b68';c.fillRect(0,0,800,420)
  c.font='23px Segoe UI';c.fillStyle='#ecffff'
  if(ring){
   const fwhm=1550/v
   $('output').textContent=v
   c.fillText('FWHM = '+fwhm.toFixed(3)+' nm',28,40)
   for(let j=0;j<=4;j++){
    const x=80+160*j
    line(c,x,63,x,349,'#ffffff38')
    c.fillText((1549+j*.5).toFixed(1),x-37,388)
   }
   for(let i=0;i<=4;i++)line(c,80,68+70*i,720,68+70*i,'#ffffff40')
   c.fillText('1',44,76);c.fillText('0',44,356);c.fillText('λ (nm)',648,40)
   c.beginPath()
   for(let i=-320;i<=320;i++)c.lineTo(400+i,348-280/(1+(2*i/(320*fwhm))**2))
   c.strokeStyle='#59f4f8';c.lineWidth=4;c.stroke()
   line(c,400-160*fwhm,208,400+160*fwhm,208,'#ffec73',6)
  }else{
   $('output').textContent=v+' units'
   line(c,40,210,760,210,'#ffffff70',2)
   for(const x of [230,570]){
    c.fillStyle='#95ebff88';c.beginPath();c.ellipse(x,210,14,145,0,0,7);c.fill()
   }
   for(let y=-60;y<=60;y+=30){
    const y2=y-2*v
    if(Math.abs(y2)>145)continue
    line(c,60,210-v,230,210+y,'#b3ff96',2)
    line(c,230,210+y,570,210+y2,'#b3ff96',2)
    line(c,570,210+y2,740,210+v,'#b3ff96',2)
   }
   line(c,60,210,60,210-v,'#fff37c',7);line(c,740,210,740,210+v,'#fff37c',7)
   c.fillStyle='white';c.fillText('Object',28,390);c.fillText('Image',685,390);c.fillText('f',142,390);c.fillText('2f',390,390);c.fillText('f',651,390)
   c.fillText('Magnification = −1',302,42)
  }
 }
 input.oninput=draw;draw()
}
