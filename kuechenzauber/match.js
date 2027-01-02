'use strict'
// Only the host advances the shared game. Every request names a specific
// falling object, never an ingredient type or a client-supplied score.
function startMatch(channel,host,kind,roundSeed,dispose){
 const session={
  host,other:{lives:3,score:0},lastSync:-Infinity,anchor:0,rate:0,revision:0,
  localReady:false,remoteReady:false,running:false,ended:false,
  localPause:false,remotePaused:false,
  get paused(){return this.localPause||this.remotePaused},
  close(){this.ended=true;dispose()},
  send(packet){
   if(channel.readyState==='open')channel.send(JSON.stringify(packet))
  },
  ready(){
   if(this.localReady)return
   this.localReady=true
   $('startCooking').disabled=true
   $('startCooking').textContent=translate('Warte auf die andere Person …')
   this.send({type:'ready'})
   this.start()
  },
  start(){
   if(!this.localReady||!this.remoteReady||this.running)return
   this.running=true
   $('roundPreview').close()
   last=performance.now()
   schedulePlay()
  },
  pause(on){
   this.localPause=on
   this.send({type:'pause',on})
   if(!on)this.resume()
  },
  resume(){
   if(this.paused||finished)return
   if($('remotePause').open)$('remotePause').close()
   last=null
   schedulePlay()
  },
  paint(){
   if(kind!=='versus')return
   const other=this.other
   for(const id of ['otherScore','watchScore']){
    const node=$(id)
    node.textContent=translate('Gegenseite')+' · '+other.score+translate(' Pkt.')
    const hearts=document.createElement('span')
    hearts.setAttribute('aria-label',translate('Leben')+' '+other.lives+'/3')
    hearts.innerHTML=[0,1,2].map(n=>'<img alt="" src="assets/ui/'+(n<other.lives?'life':'lost')+'.svg">').join('')
    node.append(hearts)
   }
  },
  publish(){
   if(!this.running||this.ended)return
   const score=points()
   if(this.sentLives===lives&&this.sentScore===score)return
   this.sentLives=lives;this.sentScore=score
   this.send({type:'score',score,lives})
  },
  sync(){
   if(!host||kind!=='coop'||!this.running||this.ended)return
   const contents=basket.join(',')
   if(this.contents!==contents){this.contents=contents;this.revision++}
   this.send({type:'state',lives,correct,bonus,served,basket,revision:this.revision,
    trays:RECIPES.map((r,i)=>[r.id,[...found[i]]]),
    items:drops.map(d=>[d.num,d.id,d.glass,d.born]),
    clock,slow:!!slow,rate:speed()*(slow ? .35 : 1)})
  },
  finish(){
   if(this.ended)return
   if(kind==='versus'){
    this.publish()
    if(this.other.lives){
     hidePrize()
     $('gameScreen').hidden=true
     $('watch').hidden=false
     return
    }
   }else this.sync()
   this.ended=true
   $('watch').hidden=true
   for(const id of ['remotePause','guide','pause'])if($(id).open)$(id).close()
   finishWithArt()
  }
 }
 match=session
 channel.onmessage=event=>{
  if(match!==session||session.ended)return
  try{
   if(typeof event.data!=='string'||event.data.length>8192)throw Error()
   const p=JSON.parse(event.data)
   if(p.type==='ready'){session.remoteReady=true;session.start();return}
   if(!session.running)return
   if(p.type==='pause'){
    session.remotePaused=!!p.on
    if(session.remotePaused&&!finished){
     suspendPlay()
     if(!$('remotePause').open)$('remotePause').showModal()
    }else{
     if($('remotePause').open)$('remotePause').close()
     session.resume()
    }
    return
   }
   if(kind==='versus'){
    if(p.type!=='score'||!validCount(p.score)||!validCount(p.lives,3)||!session.other.lives)return
    session.other={score:p.score,lives:p.lives}
    session.paint()
    if(!lives&&!p.lives)session.finish()
   }else if(host){
    if(finished||session.paused)return
    if(p.type==='catch'){
     const d=drops.find(d=>d.num===p.num)
     if(d)take(d)
    }else if(p.type==='empty'&&p.revision===session.revision&&basket.length)$('clearBtn').click()
   }else if(p.type==='state')applySharedState(session,p)
   else if(p.type==='break'&&validCount(p.glass,4))glassBreak(p.glass)
   else if(p.type==='reward'){
    const dish=COOKBOOK.find(r=>r.id===p.id)
    if(dish&&RECIPES.includes(dish))unlock(dish)
    else if(p.id===SOCKS.id)recent.push({r:SOCKS,fresh:false})
    if(recent.length)showReward()
   }
  }catch{channel.close()}
 }
 begin(kind,{seed:roundSeed})
}
const validCount=(n,limit=1e9)=>Number.isInteger(n)&&n>=0&&n<=limit
function applySharedState(session,p){
 if(!validCount(p.lives,5)||!validCount(p.correct)||!validCount(p.served)||!validCount(p.bonus)||
    !Number.isFinite(p.clock)||!Number.isFinite(p.rate)||p.rate<0||p.rate>4||
    !Array.isArray(p.items)||p.items.length>16||!Array.isArray(p.trays)||p.trays.length!==3||
    !Array.isArray(p.basket)||p.basket.length>5||!p.basket.every(id=>typeof id==='string'&&Object.hasOwn(ITEMS,id)))throw Error()
 const trays=p.trays.map(([id,list])=>{
  const r=COOKBOOK.find(r=>r.id===id)
  if(!r||!Array.isArray(list)||!list.every(i=>r.needs.includes(i)))throw Error()
  return r
 })
 const keep=new Set()
 for(const [num,id,glass,born] of p.items){
  if(!validCount(num)||!Number.isFinite(born)||typeof id!=='string'||
    !(Object.hasOwn(ITEMS,id)||id==='bird'||id==='heart'||(id==='glass'&&validCount(glass,4))))throw Error()
  keep.add(num)
  if(!drops.some(d=>d.num===num))addDrop(num,id,glass,born)
 }
 for(const d of drops)if(!keep.has(d.num))removeDrop(d)
 session.anchor=p.clock;session.rate=p.rate
 clock=Math.abs(clock-p.clock)>100?p.clock:clock*.6+p.clock*.4
 $('garden').classList.toggle('slow',!!p.slow)
 const key=JSON.stringify([p.trays,p.basket,p.lives,p.bonus,p.correct,p.served])
 if(key===session.lastState)return
 session.lastState=key
 const gain=p.correct>correct,loss=p.lives<lives,healed=p.lives>lives
 const cleared=basket.length&&!p.basket.length
 lives=p.lives;correct=p.correct;bonus=p.bonus;served=p.served
 RECIPES=trays;found=p.trays.map(([,list])=>new Set(list))
 basket=p.basket;session.revision=p.revision
 finished=!lives
 hud();render()
 if(gain||healed)sound()
 setStatus(translate(loss?'−1 Leben':healed?'Ein Leben zurück!':cleared?'Fundkorb geleert!':'Fange alle Gläser!'),loss,loss)
 if(finished)session.finish()
}
const finishWithArt=showEnd
showEnd=()=>{if(paired()&&match)match.finish();else finishWithArt()}
$('remotePause').oncancel=e=>e.preventDefault()
$('leaveRemote').onclick=$('leaveWatch').onclick=home
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&match?.running&&!finished&&!match.paused)$('pauseBtn').click()
})
