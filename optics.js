'use strict'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function line(c,a,b,x,y,color,width=1){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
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
