'use strict'
// A tiny orthographic WebGL stage. The rig uses centimetre-like model units,
// positive Y down and positive Z toward the viewer.
function avatarRenderer(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const {sin,cos,PI}=Math
 const program=gl.createProgram()
 function shader(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos;
 attribute vec3 normal;
 attribute vec2 tex;
 uniform mat4 model;
 uniform mat3 normalMat;
 varying vec3 norm;
 varying vec2 uv;
 varying float front;
 varying float altitude;
 void main(){
  vec4 p=model*vec4(pos,1.);
  gl_Position=vec4(p.x/130.,(112.-p.y)/140.,-p.z/240.,1.);
  norm=normalMat*normal;
  uv=tex;
  front=normal.z;
  altitude=p.y;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 uniform vec3 tone;
 uniform float shine;
 uniform float paint;
 uniform sampler2D ink;
 varying vec3 norm;
 varying vec2 uv;
 varying float front;
 varying float altitude;
 void main(){
  vec3 n=normalize(norm);
  vec3 l=normalize(vec3(-.48,-.81,.59));
  float d=dot(l,n);
  float spec=pow(max(0.,dot(n,normalize(vec3(0.,0.,1.)+l))),32.);
  vec3 c=tone;
  if(paint>.5&&front>0.){vec4 t=texture2D(ink,uv);c=mix(c,t.rgb,t.a);}
  vec3 ambient=vec3(.56,.51,.60)+vec3(.52,.54,.51)*smoothstep(-.31,.86,d);
  float rim=pow(1.-clamp(n.z,0.,1.),3.);
  vec3 light=c*ambient+shine*spec*vec3(1.,.96,.9)+rim*vec3(.11,.18,.27)+vec3(.07,.043,.012)*max(0.,-n.x-n.y-.9);
  if(paint>1.5)light*=.79+.21*smoothstep(85.,114.,altitude);
  if(shine<0.)light=c;
  gl_FragColor=vec4(light,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.enable(gl.DEPTH_TEST)
 const uniforms={}
 for(const k of ['model','normalMat','tone','shine','paint'])uniforms[k]=gl.getUniformLocation(program,k)
 const attrs=['pos','normal','tex'].map(k=>gl.getAttribLocation(program,k))
 attrs.forEach(a=>gl.enableVertexAttribArray(a))
 const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
 function mul(a,b){
  const m=new Float32Array(16)
  for(let i=0;i<16;i++){
   const j=i%4,k=i-j
   m[i]=a[j]*b[k]+a[j+4]*b[k+1]+a[j+8]*b[k+2]+a[j+12]*b[k+3]
  }
  return m
 }
 function move(parent,x,y,z,rx=0,ry=0,rz=0){
  let m=mul(parent,[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1])
  if(ry)m=mul(m,[cos(ry),0,-sin(ry),0,0,1,0,0,sin(ry),0,cos(ry),0,0,0,0,1])
  if(rx)m=mul(m,[1,0,0,0,0,cos(rx),sin(rx),0,0,-sin(rx),cos(rx),0,0,0,0,1])
  if(rz)m=mul(m,[cos(rz),sin(rz),0,0,-sin(rz),cos(rz),0,0,0,0,1,0,0,0,0,1])
  return m
 }
 function buffer(target,values){
  const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,values,gl.STATIC_DRAW);return b
 }
 function lathe(rows,segments=32,curve=0){
  const data=[],indices=[]
  rows.forEach(([y,r],i)=>{
   const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)]
   const ny=a[1]-b[1],nr=b[0]-a[0],length=Math.hypot(ny,nr)||1
   for(let j=0;j<=segments;j++){
    const u=j*2*PI/segments,s=sin(u),c=cos(u)
    data.push(s*r+curve*(1-y)*(1-y),y,c*r,nr*s/length,(ny+2*curve*(1-y)*nr*s)/length,nr*c/length,(s*r+1)/2,(y+1)/2)
    if(i&&j){const t=i*(segments+1)+j;indices.push(t,t-1,t-1-segments,t-1,t-2-segments,t-1-segments)}
   }
  })
  return {v:buffer(gl.ARRAY_BUFFER,new Float32Array(data)),i:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices)),count:indices.length}
 }
 const ball=lathe(Array.from({length:25},(_,i)=>[-cos(PI*i/24),sin(PI*i/24)]),40)
 const tube=lathe([[-1,0],[-1,.87],[-.91,1],[.91,1],[1,.87],[1,0]])
 const shirt=lathe([[-1,0],[-.98,.48],[-.85,.85],[-.65,1],[.16,.93],[.8,1],[.94,1],[1,.94],[1,0]])
 const hair=lathe([[-1,0],[-.85,.18],[-.54,.56],[-.14,.91],[.22,1],[.62,.82],[.9,.51],[1,0]],28,.19)
 const block=lathe([[-1,0],[-1,.93],[-.84,1],[.84,1],[1,.93],[1,0]],4)
 function box(m,x,y,z,a,b,c,hue,g=.07){
  const q=mul(move(m,x,y,z),[a,0,0,0,0,1,0,0,0,0,c,0,0,0,0,1])
  mesh(block,move(q,0,0,0,0,PI/4),1.414,b,1.414,hue,g)
 }
 const bottle=lathe([[-1,0],[-1,.42],[-.87,.42],[-.84,.32],[-.29,.32],[.56,1],[.85,1],[1,.85],[1,0]])
 const prism=lathe([[-1,0],[-1,1],[-.9,1],[.9,1],[1,1],[1,0]],3)
 function texture(paint){
  const c=document.createElement('canvas');c.width=c.height=512
  const p=c.getContext('2d');p.scale(5.12,5.12);paint(p)
  const id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,id)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  return id
 }
 function face(blink,surprise,laugh=false,focus=false){
  return texture(p=>{
   function oval(x,y,a,b,hue){p.fillStyle=hue;p.beginPath();p.ellipse(x,y,a,b,0,0,PI*2);p.fill()}
   function curve(x,y,cx,cy,u,v,width,color){
    p.strokeStyle=color;p.lineWidth=width;p.lineCap='round';p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(cx,cy,u,v);p.stroke()
   }
   for(const side of [-1,1]){
    p.save()
    if(side===-1){p.translate(100,0);p.scale(-1,1)}
    curve(59,focus?48:44,70,focus?41:38,82,43,4.8,'#2d1b25')
    const glow=p.createRadialGradient(80,70,0,80,70,12)
    glow.addColorStop(0,'#eb6e67aa');glow.addColorStop(1,'#e46e5400')
    oval(80,70,13,9,glow)
    if(blink)curve(59,62,70,laugh?49:66,80,60,3.8,'#351f24')
    else{
     oval(70,60,12.3,12.6,'#25131e')
     oval(70,61.5,11.9,11.5,'#fffaef')
     const iris=p.createLinearGradient(0,49,0,72)
     iris.addColorStop(0,'#1d0f1b');iris.addColorStop(.52,'#572823');iris.addColorStop(1,'#e4862a')
     oval(68.5,60,9.3,11.7,iris)
     oval(68,58,6.6,8.5,'#211327')
     curve(60,53,71,45,82,54,2.4,'#271827')
     curve(64,68,70,72,74,66,1.25,'#ffc460')
     oval(65,54,3.2,3.1,'white');oval(73,62,1.65,1.65,'#fffce7')
     oval(69,68,1.4,1.4,'#fff2a1')
    }
    p.restore()
   }
   if(surprise)oval(50,81,4,5,'#8e3f34')
   else if(laugh){
    oval(50,81,9,5.4,'#692839');oval(50,83,5.6,2.6,'#ff8b89')
    curve(43,78,50,80,57,78,2.7,'#fffdeb')
   }else{
    curve(41,79,51,focus?81:87,59,77,2.5,'#743425')
    if(!focus)curve(44,80,50,84,56,79,1.7,'#fffaf0')
   }
  })
 }
 const faces=[face(false,false),face(true,false),face(false,true),face(true,false,true),face(false,false,false,true),face(false,false,true)]
 const print=texture(p=>{
  p.fillStyle='#fffbec';p.textAlign='center';p.font='900 22px Arial';p.fillText('IZTECH',50,55,83)
  p.strokeStyle='#ffede5';p.lineWidth=.9;p.strokeText('IZTECH',50,55,83)
 })
 let previous
 const colors={}
 function mesh(shape,m,a,b,c,hue,gloss=.055,tex=null){
  if(previous!==shape){
   gl.bindBuffer(gl.ARRAY_BUFFER,shape.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,shape.i)
   attrs.forEach((v,i)=>gl.vertexAttribPointer(v,i===2?2:3,gl.FLOAT,false,32,i*12));previous=shape
  }
  const model=mul(m,[a,0,0,0,0,b,0,0,0,0,c,0,0,0,0,1])
  gl.uniformMatrix4fv(uniforms.model,false,model)
  gl.uniformMatrix3fv(uniforms.normalMat,false,[m[0]/a,m[1]/a,m[2]/a,m[4]/b,m[5]/b,m[6]/b,m[8]/c,m[9]/c,m[10]/c])
  if(!colors[hue])colors[hue]=[0,2,4].map(i=>parseInt(hue.slice(i,i+2),16)/255)
  gl.uniform3fv(uniforms.tone,colors[hue]);gl.uniform1f(uniforms.shine,gloss)
  gl.uniform1f(uniforms.paint,tex?(tex===print?2:1):0)
  if(tex)gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.drawElements(gl.TRIANGLES,shape.count,gl.UNSIGNED_SHORT,0)
 }
 const skin='ffbc88',jeans='ccc6be',red='bb1c35',shoe='272631'
 function sphere(m,x,y,z,a,b,c,col,g){mesh(ball,move(m,x,y,z),a,b,c,col,g)}
 const stretch=(m,x,y,z)=>mul(m,[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1])
 const limit=v=>Math.min(1,Math.max(0,v))
 function smooth(v){v=limit(v);return v*v*(3-2*v)}
 let yaw=-.32
 return function render(action,dir,time,lean,progress=.5,attention=0,talk=false){
  const walk=action==='walk',sit=action==='sit',carry=action==='carry',air=carry||action==='fall'
  const science=['atom','prism','flask'].includes(action),bench=action==='bench',vr=action==='vr',dance=action==='cheer'
  const wave=action==='wave',phase=sin(time*10),breath=sin(time*3.1)
  const u=progress,open=smooth(u*6)*smooth((1-u)*7),equip=smooth((u-.08)*5)*smooth((1-u)*7)
  const win=bench&&u>.69&&u<.91
  const bounce=dance?Math.max(0,sin(u*PI*4-.48)):0
  const crouch=dance?Math.max(0,-sin(u*PI*4-.48)):0
  const tilt=walk?.07*phase:vr?.12*sin(u*24):dance?.19*sin(u*PI*4):0
  const turn=dir*(walk?1.09:bench?.51:science?.26:sit?.51:vr?.12:.29)
  yaw+=(turn-yaw)*.28
  const bob=walk?-Math.abs(phase)*5.8:dance?-bounce*17+crouch*3:vr?-Math.abs(sin(u*21))*3.4:breath*1.1
  const body=move(move(I,0,132+(sit?41:0)+bob,0,-.165,0,lean+tilt*.3),0,0,0,0,yaw)
  const hip=move(body,0,-1,0),spine=move(hip,0,-2,0,sit?.1:bench?-.07:0,0,tilt*.42)
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  sphere(hip,0,1,0,19,10,12,jeans)
  for(const s of [-1,1]){
   const motion=phase*s
   const leg=stretch(move(hip,s*10,2,0,sit?1.32:walk?.68*motion:air?.54*motion:bounce*.38,0,-s*(.12+bounce*.33)),1.12,.73,1.09)
   mesh(tube,move(leg,0,12,0),9.2,14,10.6,jeans)
   mesh(tube,move(leg,s*8,13,1),2.6,6.4,7,'b4b1b1')
   const knee=move(leg,0,24,0,sit?-1.26+sin(time*3.3+s)*.22:walk?-.68*Math.max(0,-s*cos(time*8)):-.08)
   sphere(knee,0,0,0,8.8,8,9.8,jeans)
   mesh(tube,move(knee,0,11,0),8.35,12.4,9.1,'d3cec5')
   mesh(tube,move(knee,0,21,0),8.85,2.8,9.5,'bcb8b5')
   const foot=move(knee,0,27,3,walk?-.18*motion:0,s*.14)
   sphere(foot,0,3,2,10.1,4.5,15.7,'a0a2a3')
   sphere(foot,0,0,2,10.3,6.4,15.8,shoe)
   sphere(foot,0,-2,6,6.3,5,6,'871b31')
   for(const z of [6,9,12])sphere(foot,0,-5+(z-6)*.28,z,5.2,.72,1,'ebddd4')
  }
  mesh(tube,move(spine,0,-43,0),8,10,8,skin)
  mesh(shirt,move(spine,0,-21,0),22,22,15.2,red,.035,print)
  sphere(spine,0,-41,0,10,3.8,10,'811127')
  sphere(spine,0,-42,0,8,3.2,8,skin)
  for(const s of [-1,1]){
   const working=science&&s===dir,raised=wave&&s===1
   const reach=bench&&s===dir
   const grip=vr?(1-equip)*open:0
   const swing=vr?(1.05+sin(u*24+s)*.6)*open:reach?.83+sin(u*23)*.12:bench?.55:working?.58:sit?.9:walk?-s*phase*.69:.13
   const lift=air?2.16+phase*.21:dance?.58+bounce*1.61:raised?1.98+sin(time*10)*.39:working?.88:reach?(win?2.15:1.04):vr?.95+grip*1.2+sin(u*20+s)*.31:sit?.23:.21
   const arm=move(spine,s*19,-34,0,swing,0,-s*lift)
   mesh(tube,move(arm,0,12,0),5.65,10,5.6,skin)
   sphere(arm,0,.7,0,7.8,7.6,8.5,red)
   mesh(tube,move(arm,0,6,0),7.8,7,8.6,red)
   mesh(tube,move(arm,0,12,0),7.85,1,8.7,'8b0e24')
   const fore=move(arm,0,19,0,working?.53:vr?.58:bench?.23:raised?.2:sit?-.3:walk?.35:.18,0,working?-s*.49:reach?s*.42:sit?s*.78:0)
   sphere(fore,0,5,0,5.4,10,5.5,skin)
   if(s===1){
    mesh(tube,move(fore,0,11,0),5.75,2.5,6,'cbd0d9',.45)
    sphere(fore,1.5,11,5,4.3,4.6,1.9,'ece7d9',.4)
    sphere(fore,1.5,11,6.4,3.2,3.2,1.1,'416687',.28)
   }
   if(vr&&equip>.3){
    mesh(tube,move(fore,0,16,6,.45),4,10,4,'222c4b')
    sphere(fore,0,14,9,7,5,6,'d8edff')
    sphere(fore,0,13,14,3,2,1.8,'14edff',-1)
   }
   sphere(fore,0,18,0,7.1,7.5,7.2,skin)
   sphere(fore,-s*4,16,3,3,4.7,3,skin)
  }
  const glance=vr?sin(u*15)*.64:bench?dir*(win?-.5:.28):science?dir*.19:walk?-.18*dir:-yaw*.48+attention*.51+sin(time*.99)*.084
  const nod=vr?.14+cos(u*20)*.23:bench?(win?.34:-.12+sin(u*29)*.08):science?-.08:.105
  const head=stretch(move(spine,0,-76+breath*.8,0,nod+breath*.025,glance,tilt+ (science?dir*.13:breath*.045)),1.49,1.35,1.43)
  const eyes=air?2:win||dance&&bounce>.26?3:time%3.73<.14?1:talk&&sin(time*13)>.05?5:bench||science?4:0
  mesh(ball,head,31,32,29.3,skin,.035,faces[eyes])
  sphere(head,0,11.8,27.3,1.95,1.55,1.85,'f2a574')
  for(const s of [-1,1]){
   sphere(head,s*30,5,-.4,5,7.7,5.8,skin)
   sphere(head,s*31.5,5,3.5,2.6,4.4,1.9,'d5805d')
  }
  const dark='211826'
  sphere(head,0,-12,-6,33,26,30,dark,.08)
  for(const s of [-1,1]){
   mesh(ball,move(head,28*s,-7,4,0,0,s*.11),4.6,14,10,dark,.085)
   mesh(hair,move(head,24*s,-20,9,-.08,0,s*.47),10,16,14,'302327',.095)
  }
  for(const [x,y,z,rz,ry,sz,tint] of [
   [-21,-25,12,-.57,.14,13,'251d22'],[-12,-30,15,-.68,0,15,'302429'],[0,-31,13,-.53,.18,17,'30252a'],
   [12,-28,13,.44,0,15,'211820'],[18,-25,17,.92,0,12,'2c2025'],[4,-24,23,-1.04,.12,14,'39292b'],
   [-10,-21,22,-.92,-.15,10,'2d2225'],[-19,-18,18,-.43,.2,9,'302329']
  ])mesh(hair,move(head,x,y,z,.22,ry,rz),sz*.7,sz,sz*.73,tint,.085)
  function glint(m,x,y,z,r,color){
   for(const a of [0,PI/2])mesh(ball,move(m,x,y,z,0,0,a),r*.19,r,r*.18,color,-1)
   sphere(m,x,y,z+1,r*.27,r*.27,r*.24,'ffffff',-1)
  }
  if(bench&&open>0){
   const f=open+.09*sin(u*PI*6)*smooth((.35-u)*6)*open
   const d=stretch(move(I,dir*42,139+32*(1-open),32,-.17,-dir*.16),f,f,f)
   for(const s of [-1,1]){
    box(d,s*52,19,3,5,18,9,'213250')
    box(d,s*52,34,3,8,3,11,'738ca7')
    box(d,s*52,28,3,5.2,1.4,9.3,'23d8ef',-1)
   }
   box(d,0,0,0,66,5,16,'1e3453')
   box(d,0,-4,0,67,2.4,17,'92b7cb',.26)
   box(d,0,1,16,60,1,1,'4edcf7',-1)
   const source=move(d,-dir*34,-20,4,0,0,dir*PI/2)
   box(d,-dir*34,-11,4,12,6,8,'334662')
   mesh(tube,source,9,16,9,'204362',.25)
   for(const a of [-12,8,15])mesh(tube,move(source,0,a,0),9.2,2,9.2,'ffae38')
   mesh(tube,move(source,0,18,0),6,4,6,'152d4d')
   mesh(tube,move(d,-dir*34,-30,4,0,time*3),5,3,5,'ed4e54')
   box(d,dir*52,-21,4,3,16,10,'243651')
   box(d,dir*49,-21,4,1,13,9,'d4f7ff')
   const lens=move(d,dir*(13+5*sin(Math.min(u,.69)*23)),-20,4)
   box(lens,0,11,0,3,3,4,'405476')
   sphere(lens,0,0,0,5,12,10,'43cde0',.65)
   if(u>.26&&u<.91){
    const err=sin(u*32)*10*(1-smooth((u-.38)*3.3))
    const ray=move(d,dir*18,-20+err/2,5,0,0,PI/2+dir*Math.atan(err/60))
    mesh(tube,ray,2.2,31,2.2,'00f3ac',-1)
    mesh(tube,move(ray,0,0,2),.9,31,.9,'eeffda',-1)
    glint(d,dir*48,-20+err,14,win?12+sin(time*17)*3:5,'89ffcf')
   }
  }
  if(vr&&open>0){
   const visor=stretch(move(head,0,6+32*(1-equip),29+11*(1-equip),-.32*(1-equip)),open,open,open)
   for(const s of [-1,1]){
    box(visor,s*29,0,-13,3.8,4,16,'303047')
    sphere(visor,s*32,0,-17,4,8,8,'d4e5ff',.26)
    sphere(visor,s*35,0,-17,1.3,4,4,'36fbff',-1)
   }
   sphere(visor,0,0,-5,33,16,12,'e6f4ff',.24)
   sphere(visor,0,0,-1,31,14,11,'17203f',.48)
   for(const s of [-1,1]){
    mesh(ball,move(visor,s*12,0,9,0,s*.14,s*.15),6,1.5,1.5,s>0?'af97ff':'15faff',-1)
    const phase=(u*3+s*.23+1)%1
    const radius=9*equip*sin(phase*PI)
    const target=move(I,s*(59+phase*23),107-phase*62,65,time,phase*5,time*.6)
    box(target,0,0,0,radius,radius,radius,s>0?'9c58ff':'00c2ed',.5)
    glint(I,s*(59+phase*23),107-phase*62,85,6*equip,'e1ffff')
   }
  }
  if(win||bounce>.01){
   const power=win?sin(PI*(u-.69)/.22):bounce
   for(const s of [-1,1])for(let i=0;i<3;i++)
    glint(I,s*(47+i*9+power*7),14+i*27-power*19,61,power*(i===1?10:6),i===1?'ffbd25':'fff5ad')
  }

  if(science){
   const prop=move(body,dir*56,-29+breath*1.7,29,0,-yaw)
   if(action==='flask'){
    mesh(bottle,prop,10,16,10,'c2faff',.5)
    mesh(tube,move(prop,0,-16,0),4.6,1.5,4.6,'4daebb')
    mesh(ball,move(prop,0,10,0),10.4,6.6,10.4,'11d8ae',.45)
    for(let i=0;i<4;i++){const f=(i*.25+time*.56)%1,r=3.1-2*f;sphere(prop,5*sin(f*9),-17-f*28,0,r,r,r,'26eac2',.6)}
   }else if(action==='atom'){
    sphere(prop,0,-7,0,6,6,6,'ff9634',.4)
    for(let k=0;k<3;k++){
     const orbit=move(prop,0,-7,0,0,.42*sin(time),time*.42+k*PI/3)
     for(let i=0;i<32;i++){const a=i*PI/16;sphere(orbit,cos(a)*22,sin(a)*7,sin(a)*17,1.05,1,1,'1268aa')}
     const a=time*2.5+k*2
     sphere(orbit,22*cos(a),7*sin(a),17*sin(a),3.7,3.7,3.7,'65e9ff',.7)
    }
   }else{
    mesh(prism,move(prop,0,-4,0,PI/2,-.25),16,7,16,'69dfff',.58)
    for(const [i,c] of ['ff4054','ff9c36','fff559','37ef82','009dff','8357ef'].entries()){
     const ray=move(prop,dir*3,-3,7,0,0,dir*(-PI/2-.55+i*.139+sin(time*2)*.08))
     mesh(tube,move(ray,0,25,0),1.2,25,1.2,c,-1)
    }
    mesh(tube,move(prop,-dir*13,-3,9,0,0,PI/2),1.7,15,1.7,'ffffff',-1)
   }
  }
 }
}
