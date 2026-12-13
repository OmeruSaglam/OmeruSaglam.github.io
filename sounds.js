'use strict'
const tones={
 drop:[[680,1310,.12]],open:[[523,539,.15],[784,790,.2]],close:[[620,356,.13]],
 switch:[[440,660,.1],[880,880,.13]],select:[[820,970,.09]],save:[[660,660,.15],[988,988,.22]],
 unlock:[[523,523,.24],[659,659,.25],[784,784,.25],[1047,1047,.4]],
 down:[[587,523,.15],[440,392,.2]],water:[[420,840,.13],[630,1260,.12],[945,1890,.14]]
}
function soundEffect(name){
 if(!enabled||!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume()
 tones[name].forEach(([from,to,length],i)=>{
  const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+i*.069
  osc.frequency.setValueAtTime(from,t)
  osc.frequency.exponentialRampToValueAtTime(to,t+length*.6)
  gain.gain.setValueAtTime(.0001,t)
  gain.gain.exponentialRampToValueAtTime(.038,t+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  osc.connect(gain).connect(ac.destination)
  osc.start(t);osc.stop(t+length+.01)
 })
}
function wireSound(){
 const button=$('#sound')
 button.title='Enable sound effects'
 button.onclick=()=>{
  enabled=!enabled
  button.innerHTML=icon(enabled?'audio':'mute')
  button.setAttribute('aria-pressed',enabled)
  button.title=enabled?'Mute sound effects':'Enable sound effects'
  if(enabled)soundEffect('water')
  else if(ac){ac.close();ac=null}
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,a,summary')
  if(!b||b===button||b.matches('[data-rank],#applySkill'))return
  soundEffect(b.closest('nav')?'switch':b.matches('#close')?'close':b.matches('#save,#export,[download],#publishLevels')?'save':b.matches('summary,[data-cv],#studio,[data-skill]')?'open':b.matches('[data-tag],[data-branch]')?'select':'drop')
 },true)
}
