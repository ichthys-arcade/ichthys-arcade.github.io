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
 {id:'hearts',name:translate('Voller Liebe'),desc:translate('Fange drei Herzen in einer Runde. Auch bei vollen Leben zählt jedes Herz. Nach je 20 Gläsern erscheint eines.'),limit:3,value:()=>heartsCaught},
 {id:'love',name:'Pierogi Love',desc:translate('Koche drei Portionen Pierogi bei hohem Tempo. Fange nur Zwiebeln, Kartoffeln, Topfen und Mehl sowie alle Gläser.'),limit:3,value:()=>served},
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

// Impact frequency, resonance, shard count and spread for each silhouette.
const glassProfiles=[
 [830,.045,14,.22], [1350,.095,17,.32], [1070,.066,24,.23],
 [495,.043,11,.29], [1830,.11,19,.39]
]
const brokenGlassBuffers=[]
function makeCrash(c,index){
 const [pitch,decay,count,spread]=glassProfiles[index],rate=c.sampleRate
 const buffer=c.createBuffer(1,Math.ceil(rate*(spread+.38)),rate)
 const out=buffer.getChannelData(0)
 // A separate deterministic generator keeps audio independent of the recipe deck.
 let seed=739+index*131
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function hit(at,hz,duration,volume){
  const start=Math.floor(at*rate),end=Math.min(out.length-start,Math.ceil(duration*7*rate))
  let previous=0
  for(let i=0;i<end;i++){
   const t=i/rate,phase=t*hz*2*Math.PI,noise=rand()-.5
   const crack=(noise-previous)*Math.exp(-t/.009)
   const ring=(Math.sin(phase)+.47*Math.sin(phase*1.67)+.21*Math.sin(phase*2.39))*Math.exp(-t/duration)
   out[start+i]+=volume*(crack*1.6+ring)
   previous=noise
  }
 }
 hit(0,pitch,decay,.16)
 hit(.011,pitch*.49,.019,.11)
 for(let i=0;i<count;i++){
  const p=(i+rand())/count
  hit(.02+p*p*spread,1200+rand()*3800,.013+rand()*.035,.066*(1-.65*p))
 }
 for(let i=0;i<out.length;i++)out[i]=.6*Math.tanh(out[i]*1.3)
 return buffer
}
function glassBreak(index){
 if(!audioOn||!audioCtx)return
 try{
  const source=audioCtx.createBufferSource()
  source.buffer=brokenGlassBuffers[index]??=makeCrash(audioCtx,index)
  source.connect(audioCtx.destination)
  source.start()
 }catch{/* Gameplay must continue when audio is unavailable. */}
}
