const pref=k=>{try{return localStorage.getItem('kuechenzauber.'+k)}catch{return null}}
function remember(k,v){try{localStorage.setItem('kuechenzauber.'+k,v)}catch{}}
let audioOn=pref('audio')!=='off',audioCtx
function prepareAudio(){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio||!audioOn)return
 try{
  audioCtx??=new Audio()
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
 }catch{}
}
function sound(dish=false){
 if(!audioOn||!audioCtx)return
 const c=audioCtx,t=c.currentTime,o=c.createOscillator(),gain=c.createGain()
 o.type='sine'
 o.frequency.setValueAtTime(dish?260:430,t)
 o.frequency.exponentialRampToValueAtTime(dish?970:630,t+(dish ? 0.09:.045))
 gain.gain.setValueAtTime(.0001,t)
 gain.gain.exponentialRampToValueAtTime(dish ? 0.085:.045,t+.009)
 gain.gain.exponentialRampToValueAtTime(.0001,t+(dish ? 0.27:.115))
 o.connect(gain);gain.connect(c.destination);o.start(t);o.stop(t+.3)
}
function setSky(){
 const hour=new Date().getHours()
 $('garden').setAttribute('data-sky',hour<6||hour>=21?'night':hour<9?'dawn':hour>=18?'sunset':'day')
}
function puff(){
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const b=$('basket')
 if(!b.getBoundingClientRect)return
 for(let i=0;i<12;i++){
  const p=document.createElement('i')
  if(!p.animate)return
  p.className='flour-cloud'
  p.style.left=(5+90*(i+.5)/12)+'%'
  b.append(p)
  p.animate([{opacity:0,transform:'scale(.3)'},{opacity:.93,offset:.21},{opacity:0,transform:'translate('+(i%2?13:-13)+'px,-'+(24+i%4*7)+'px) scale(1.7)'}],{duration:480+i%3*70,easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
const goals=[
 {id:'perfect',name:translate('Fehlerfrei'),desc:translate('Koche drei Gerichte in Folge ohne Fehlgriff. Socken zählen nicht als Fehler.'),limit:3,value:()=>streak},
 {id:'ten',name:translate('Sockenjäger'),desc:translate('Sammle zehn Socken in einer Runde. Leeren setzt den Zähler nicht zurück.'),limit:10,value:()=>socksCaught}
]
const medals=new Set(goals.filter(g=>pref(g.id)==='yes').map(g=>g.id))
let selectedGoal=goals[0],newMedal=false
function activeGoal(){return mode==='mission'?selectedGoal:null}
function updateTasks(){
 const g=activeGoal()
 if(!g||lives<=0||g.value()<g.limit)return
 newMedal=!medals.has(g.id)
 medals.add(g.id)
 remember(g.id,'yes')
 finished=true
 endPending=true
 holds.clear()
}
function goalCard(g,playing=false){
 const done=medals.has(g.id)
 const status=playing?g.value()+' / '+g.limit:done?translate('Geschafft'):translate('Offen')
 return '<b class="badge'+(done?' earned':'')+'">'+g.name+'</b><strong>'+status+'</strong><p>'+g.desc+'</p>'
}
function chooseGoal(){
 $('goalList').innerHTML=goals.map(g=>'<button type="button" class="goal" id="pick-'+g.id+'">'+goalCard(g)+'</button>').join('')
 for(const g of goals)$('pick-'+g.id).onclick=()=>{
  selectedGoal=g
  $('goals').close()
  begin('mission')
 }
 $('goals').showModal()
}
function initExtras(){
 const labels=()=>{for(const id of ['menuAudio','pauseAudio']){
  $(id).textContent=audioOn?translate('Ton an'):translate('Ton aus')
  $(id).setAttribute('aria-pressed',String(audioOn))
 }}
 labels()
 $('menuAudio').onclick=$('pauseAudio').onclick=()=>{
  audioOn=!audioOn;remember('audio',audioOn?'on':'off');labels();prepareAudio();sound()
 }
 $('goalsBtn').onclick=chooseGoal
 $('goalClose').onclick=()=>$('goals').close()
}
