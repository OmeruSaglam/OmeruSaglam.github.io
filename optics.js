'use strict'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function line(c,a,b,x,y,color,width=1){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function interactiveDemo(type){
 const ring=type==='ring'
 return `<canvas id="model" data-kind="${type}" width="800" height="420" aria-label="${ring?'Resonance linewidth':'Ray trace through the 1:1 relay lens'}"></canvas>
 <label>${ring?'Loaded Q':'Object height'} <output></output><input type="range" min="${ring?4500:-5}" max="${ring?9400:5}" step="${ring?100:.1}" value="${ring?4500:4}"></label>`
}
// Final relay prescription from OpTaliX (mm) and refractive indices at 587.6 nm.
const relay={
 R:[-2139.67892,-37.0112642,-61.7721347,Infinity,61.7721347,37.0112642,2139.67892],
 T:[137.4836,15.00127,4.352755,.09655092,.09655092,4.352755,15.00127,137.1862],
 N:[1,1.5168,1.67271,1,1,1.67271,1.5168,1],
 get end(){return this.T.reduce((a,b)=>a+b)},
 vertex(k){return this.T.slice(0,k+1).reduce((a,b)=>a+b)},
 edge(k,h){const r=this.R[k];return this.vertex(k)+(r===Infinity?0:r-Math.sign(r)*Math.sqrt(r*r-h*h))},
 // Exact Snell refraction in the meridional plane. Returns [z, height] at every surface.
 trace(h,slope){
  let z=0,y=h,a=Math.atan(slope)
  const pts=[[z,y]]
  this.R.forEach((r,k)=>{
   const v=this.vertex(k)
   let x=v
   for(let i=0;i<8;i++)x=this.edge(k,y+(x-z)*Math.tan(a))
   y+=(x-z)*Math.tan(a);z=x;pts.push([z,y])
   const normal=r===Infinity?0:-Math.asin(y/r)
   a=normal+Math.asin(Math.sin(a-normal)*this.N[k]/this.N[k+1])
  })
  y+=(this.end-z)*Math.tan(a);pts.push([this.end,y])
  return pts
 },
 // Find the launch slope that reaches a given height in the stop.
 aim(h,target){
  const d=this.vertex(3)
  let s=(target-h)/d
  for(let i=0;i<9;i++)s-=(this.trace(h,s)[4][1]-target)/d
  return s
 }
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
   const X=z=>42+z*2.284,Y=h=>205-h*10.2
   line(c,30,205,770,205,'#ffffff60')
   for(const [a,b,tone] of [[0,1,'#7fd8ff66'],[1,2,'#b7a2ff88'],[4,5,'#b7a2ff88'],[5,6,'#7fd8ff66']]){
    c.beginPath()
    for(let h=-15;h<=15;h++)c.lineTo(X(relay.edge(a,h)),Y(h))
    for(let h=15;h>=-15;h--)c.lineTo(X(relay.edge(b,h)),Y(h))
    c.closePath();c.fillStyle=tone;c.fill();c.strokeStyle='#eafaff';c.lineWidth=1.3;c.stroke()
   }
   let sum=0
   for(let j=-3;j<=3;j++){
    const pts=relay.trace(v,relay.aim(v,j*5.067/3))
    c.beginPath();for(const [z,h] of pts)c.lineTo(X(z),Y(h))
    c.strokeStyle='#ffd166';c.lineWidth=2;c.stroke()
    sum+=pts.at(-1)[1]
   }
   const image=sum/7
   line(c,X(0),205,X(0),Y(v),'#59f4f8',7);line(c,X(relay.end),205,X(relay.end),Y(image),'#59f4f8',7)
   $('output').textContent=v.toFixed(1)+' mm'
   c.fillStyle='white';c.fillText('Object',18,395);c.fillText('Image',704,395)
   c.fillText('Image height = '+(Math.abs(image)<.05?0:image).toFixed(1).replace('-','−')+' mm',268,33)
  }
 }
 input.oninput=draw;draw()
}
