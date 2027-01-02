'use strict';

const ITEMS={
 toastbread:{name:translate('Toastbrot')},ham:{name:translate('Schinken')},coffee:{name:translate('Kaffee')},mascarpone:{name:'Mascarpone'},ladyfingers:{name:translate('Biskotten')},cocoa:{name:translate('Kakao')},apple:{name:translate('Apfel')},cinnamon:{name:translate('Zimt')},
 chives:{name:translate('Schnittlauch')},egg:{name:translate('Ei')},butter:{name:translate('Butter')},milk:{name:translate('Milch')},sugar:{name:translate('Zucker')},bread:{name:translate('Baguette')},pasta:{name:translate('Nudeln')},bacon:{name:translate('Speck')},pepper:{name:translate('Pfeffer')},meat:{name:translate('Faschiertes')},garlic:{name:translate('Knoblauch')},yeast:{name:translate('Hefe')},ketchup:{name:'Ketchup'},
 walnut:{name:translate('Walnuss')},lemon:{name:translate('Zitrone')},jam:{name:translate('Marmelade')},orange:{name:translate('Orange')},vanilla:{name:translate('Vanille')},peanut:{name:translate('Erdnuss')},chocolate:{name:translate('Schokolade')},
 flour:{name:translate('Mehl')},mushroom:{name:translate('Pilz')},broccoli:{name:translate('Brokkoli')},
 tomato:{name:translate('Tomate')},cheese:{name:translate('Käse')},salami:{name:'Salami'},onion:{name:translate('Zwiebel')},potato:{name:translate('Kartoffel')},curd:{name:translate('Topfen')},pumpkin:{name:translate('Kürbis')},spider:{name:translate('Spinne')},sock:{name:translate('Socke')},carrot:{name:translate('Karotte')}
};
const itemArt=id=>'<img class="piece" draggable="false" alt="" src="assets/items/'+id+'.svg">'
let RECIPES=[]
const COOKBOOK=[
 {id:'pizza',title:'Pizza',color:'#f9e3b9',needs:['tomato','cheese','salami'],reward:translate('Pizza-Party'),desc:'Woodstock und seine Freunde bringen die fertige Pizza!'},
 {id:'pierogi',title:'Pierogi',color:'#f5e5c9',needs:['onion','potato','curd','flour'],reward:'Pierogi',desc:'Zwiebeln, Kartoffeln, Topfen und Mehl – fertig sind die kleinen Lieblinge!'},
 {id:'halloween',title:translate('Halloween-Brühe'),color:'#e4ddf2',needs:['pumpkin','spider','carrot','mushroom','broccoli'],reward:translate('Hexenküche'),desc:'Snoopy und Woodstock haben einen magischen Kessel gebraut.'},
 {id:'agnes',title:translate('Agnes Kekse'),color:'#ffe0c0',needs:['walnut','lemon','jam','orange','vanilla','peanut','chocolate','flour','egg'],reward:translate('Agnes Kekse'),desc:'Sieben Sorten in einer Dose!'},
 {id:'sacher',title:translate('Sachertorte'),reward:translate('Sachertorte'),color:'#ffe6b9',needs:['chocolate', 'flour', 'butter', 'sugar', 'egg', 'jam']},
 {id:'zapiekanka',title:'Zapiekanka',reward:'Zapiekanka',color:'#ffe6b9',needs:['bread', 'mushroom', 'cheese', 'ketchup']},
 {id:'carbonara',title:'Carbonara',reward:'Carbonara',color:'#ffe6b9',needs:['pasta', 'egg', 'bacon', 'cheese', 'pepper']},
 {id:'pancake',title:translate('Pancake'),reward:translate('Pancake'),color:'#ffe6b9',needs:['flour', 'milk', 'egg', 'butter']},
 {id:'waffles',title:translate('Belgische Waffeln'),reward:translate('Belgische Waffeln'),color:'#ffe6b9',needs:['flour', 'milk', 'egg', 'butter', 'sugar', 'yeast', 'vanilla']},
 {id:'fondue',title:translate('Käsefondue'),reward:translate('Käsefondue'),color:'#ffe6b9',needs:['cheese', 'bread', 'garlic']},
 {id:'ragu',title:'Pasta al Ragù',reward:'Pasta al Ragù',color:'#ffe6b9',needs:['pasta', 'meat', 'tomato', 'carrot', 'onion', 'garlic']},
 {id:'schlipfkrapfen',title:'Schlipfkrapfen',reward:'Schlipfkrapfen',color:'#e4efc6',needs:['onion','potato','curd','flour','chives']},
 {id:'toast',title:translate('Käse-Schinken-Toast'),reward:translate('Käse-Schinken-Toast'),color:'#ffdf9e',needs:['toastbread','cheese','ham']},
 {id:'tiramisu',title:'Tiramisu',reward:'Tiramisu',color:'#ecd1bb',needs:['ladyfingers','coffee','mascarpone','egg','sugar','cocoa']},
 {id:'applecake',title:translate('Apfelkuchen'),reward:translate('Apfelkuchen'),color:'#ffdac0',needs:['apple','flour','butter','egg','sugar','cinnamon','lemon']}
];
function difficulty(n){
 if(!Number.isInteger(n)||n<3||n>9)throw new RangeError('Rezepte brauchen 3 bis 9 Zutaten')
 return [translate('Leicht'),translate('Mittel'),translate('Schwer'),translate('Profi'),translate('Meister'),translate('Legende'),translate('Gourmet')][n-3]
}
for(const {needs} of COOKBOOK){
 difficulty(needs.length)
 if(new Set(needs).size!==needs.length||needs.some(id=>!ITEMS[id]))throw new Error('Ungültige Zutaten')
}
function tier(r,detail=false){
 if(!r.needs)return ''
 const n=r.needs.length
 return '<b class="tier level-'+n+'">'+difficulty(n)+(detail?' · '+counted(n,' Zutaten'):'')+'</b>'
}
const SOCK_BONUS=250
const SOCKS={id:'socks',title:translate('Sockenalarm!'),reward:translate('Sockenalarm!'),desc:translate('5 Socken im Korb · +250 Punkte')}
const REWARDS=COOKBOOK;
const $=id=>document.getElementById(id);
const readSave=()=>{try{const p=JSON.parse(localStorage.getItem('kuechenzauber.album.v1')||'[]');return Array.isArray(p)?p.filter(k=>REWARDS.some(r=>r.id===k)):[]}catch{return[]}};
let album=new Set(readSave()),round=0,board=[],found=[],served=0,basket=[],correct=0,bonus=0,finished=false,recent=[],endPending=false;
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(randomDraw()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const loveRun=()=>activeGoal()?.id==='love'
function freshBoard(){
 const pantry=Object.keys(ITEMS).filter(id=>id!=='sock')
 if(loveRun()){
  const needs=RECIPES[0].needs
  const others=shuffle(pantry.filter(id=>!needs.includes(id)))
  return shuffle([...needs,...others.slice(0,8)])
 }
 const shared=pantry.filter(id=>COOKBOOK.filter(r=>r.needs.includes(id)).length>=3)
 return shuffle([...pantry,...pantry,...shared,...Array(9).fill('sock')])
}
// The next 1v1 recipe depends only on the match seed and number served.
// A slow-motion pickup or the choice of tray never advances this sequence.
let recipeState,recipeHistory
function nextMatchRecipe(){
 recipeState=(Math.imul(1664525,recipeState)+1013904223)>>>0
 const choices=COOKBOOK.filter(r=>!recipeHistory.includes(r.id))
 const next=choices[Math.floor(recipeState/4294967296*choices.length)]
 recipeHistory=[...recipeHistory.slice(-2),next.id]
 return next
}
function replaceTray(slot){
 if(mode==='versus'){
  RECIPES[slot]=nextMatchRecipe()
  found[slot]=new Set()
  return
 }
 const choices=COOKBOOK.filter(r=>r.id!==RECIPES[slot].id&&
  (COOKBOOK.length<5||!RECIPES.some(active=>active.id===r.id)))
 RECIPES[slot]=choices[Math.floor(randomDraw()*choices.length)]
 found[slot]=new Set()
}
function accepts(slot,id){
 return RECIPES[slot]?.needs.includes(id)&&!found[slot].has(id)
}
function firstTray(id){return RECIPES.findIndex((_,slot)=>accepts(slot,id))}
let lives=3,activeTime=0,streak=0,heartsCaught=0,socksCaught=0
const paired=()=>mode==='coop'||mode==='versus'
const hasLives=()=>mode==='solo'||mode==='mission'||paired()
const maxLives=()=>mode==='coop'?5:3
let match=null
const mirror=()=>mode==='coop'&&match&&!match.host

let practiceSpeed=1
function speed(){
 if(mode==='free')return practiceSpeed
 if(loveRun())return 2.6+0.9*(1-Math.exp(-activeTime/60000))
 const progress=Math.min(1,activeTime/1800000)
 const maximum=mode==='mission'?3.5:4
 return .9+(maximum-.9)*progress*(2-progress)
}
function startRound(){
 newMedal=false
 hidePrize()
 $('award').hidden=true
 lives=maxLives()
 activeTime=streak=heartsCaught=socksCaught=0
 setSky()
 round++
 holds.clear()
 state=seed
 RECIPES=loveRun()?Array(3).fill(COOKBOOK.find(r=>r.id==='pierogi')):shuffle(COOKBOOK).slice(0,3)
 recipeHistory=RECIPES.map(r=>r.id)
 recipeState=state

 last=performance.now()
 $('resetBtn').hidden=mode!=='free'
 board=freshBoard()
 renderBoard()
 found=RECIPES.map(()=>new Set())
 served=correct=bonus=0
 basket=[]
 finished=endPending=false
 recent=[]
 setStatus(hasLives()?translate('Fange alle Gläser!'):translate('Fange Woodstock für Zeitlupe!'))
 render()
 hud()
}
function completed(){return served}
function full(){return basket.length>=5}
function setStatus(t,bad=false,lostLife=false){
 if(full()){t=lostLife?translate('Korb voll! −1 Leben · Jetzt leeren'):translate('Korb voll! Erst leeren, dann sammeln.');bad=true}
 $('status').classList.toggle('blocked',full())
 $('status').textContent=t;$('status').classList.toggle('bad',bad)}
function unlock(r){const fresh=!album.has(r.id);album.add(r.id);try{localStorage.setItem('kuechenzauber.album.v1',JSON.stringify([...album]))}catch{}recent.push({r,fresh});renderAlbumCount();}
function renderAlbumCount(){
 $('owned').textContent=(album.size+medals.size)+translate(' von ')+(REWARDS.length+goals.length)+translate(' gesammelt')
}
let drops=[],deck=[],clock=0,last=0,slow=0,holds=new Map(),next=0,turn=0
const field=$('board')
let fieldHeight=field.clientHeight,dropHeight=field.clientWidth>500?53:44
function resizeDrops(width){dropHeight=width>500?53:44;for(const d of drops)d.el.style.height=dropHeight+'px'}
if(window.ResizeObserver){
 new window.ResizeObserver(([entry])=>{fieldHeight=entry.contentRect.height;resizeDrops(entry.contentRect.width)}).observe(field)
}else window.onresize=()=>{fieldHeight=field.clientHeight;resizeDrops(field.clientWidth)}
const glassNames=['Wasserglas','Weinglas','Cocktailglas','Glaskrug','Sektflöte']
let glassBag=[],glassCount=0,heartDue=false,birdDue=false
function renderBoard(){
 glassBag=[];glassCount=0;heartDue=birdDue=false
 drops=[];clock=next=turn=slow=0
 deck=shuffle(board.filter(Boolean))

 $('board').innerHTML=''
 $('garden').classList.remove('slow')
}
const dropInterval=650,fallDuration=9*dropInterval
function spawn(born=clock){
 // Eleven glasses per 390 drops, spaced 35 or 36 slots apart.
 const glassTurn=hasLives()&&((turn+18)*11)%390<11
 const heartTurn=heartDue
 heartDue=glassTurn&&++glassCount%20===0
 // If a bonus shares a slot with Woodstock, let him follow it.
 if(!loveRun()&&turn%32===7)birdDue=true
 const birdTurn=birdDue&&!glassTurn&&!heartTurn
 if(birdTurn)birdDue=false
 if(glassTurn&&!glassBag.length)glassBag=shuffle([0,1,2,3,4])
 const glass=glassTurn?glassBag.pop():null
 let id=heartTurn?'heart':glassTurn?'glass':birdTurn?'bird':deck.pop()
 if(!id){deck=freshBoard();id=deck.pop()}
 addDrop(++turn,id,glass,born)
}
function addDrop(num,id,glass,born){
 const glassTurn=id==='glass',heartTurn=id==='heart'
 const el=document.createElement('button'),lane=((num-1)*3)%5
 el.className='drop';el.style.height=dropHeight+'px';el.style.left=(lane*20+10)+'%'
 if(glassTurn||heartTurn)el.className+=' pickup'
 el.innerHTML=heartTurn?'<img draggable="false" alt="" src="assets/ui/life.svg">':glassTurn?'<img draggable="false" alt="" src="assets/glass/'+glass+'.svg">':id==='bird'?'<img src="assets/woodstock.png" alt="Woodstock">':itemArt(id)
 el.setAttribute('aria-label',heartTurn?translate('Herz fangen'):glassTurn?translate(glassNames[glass]):id==='bird'?translate('Woodstock fangen'):ITEMS[id].name)
 const d={el,num,id,glass,born,laneLeft:el.style.left};drops.push(d);$('board').append(el)
 el.onpointerdown=e=>{
  if(mode==='coop'){
   if(e.button===0&&!inactive())take(d)
   return
  }
  if((glassTurn||heartTurn)&&e.button===0){take(d);return}
  if(finished||full()||e.button!==0||d.pressed||holds.has(e.pointerId))return
  d.pressed=true
  holds.set(e.pointerId,{d,x:e.clientX,y:e.clientY,slop:e.pointerType==='mouse'?9:20})
  el.setPointerCapture?.(e.pointerId)
 }
 el.onlostpointercapture=e=>{if(holds.get(e.pointerId)?.d===d)cancelHold(e)}
 el.onclick=e=>{if(mode==="coop"&&e.detail)return;if((!e.detail||!d.pressed)&&!inactive())take(d)}
}
function zone(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('.recipe,.basket')}
function clean(){document.querySelectorAll('.over').forEach(n=>n.classList.remove('over'))}
window.onpointermove=e=>{
 const held=holds.get(e.pointerId)
 if(!held)return
 if(Math.hypot(e.clientX-held.x,e.clientY-held.y)<held.slop&&!held.drag)return
 held.drag=true;let el=held.d.el;el.classList.add('held');el.style.left='0';el.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) translate(-50%,-85%) scale(1.2)';clean();zone(e)?.classList.add('over')
}
function removeDrop(d){d.el.remove();drops=drops.filter(x=>x!==d)}
function cancelHold(e){
 const held=holds.get(e.pointerId)
 if(!held)return
 holds.delete(e.pointerId)
 const {d}=held
 d.pressed=false
 d.el.classList.remove('held')
 d.el.style.left=d.laneLeft
 clean()
}
window.onpointercancel=cancelHold
window.onpointerup=e=>{
 const held=holds.get(e.pointerId)
 if(!held)return
 const {d,drag}=held
 holds.delete(e.pointerId)
 clean()
 if(full()){removeDrop(d);setStatus();return}
 const dest=drag&&d.id!=='bird'?zone(e):null
 if(dest){
  const slot=Array.prototype.indexOf.call($('recipes').children,dest)
  if(slot>=0&&accepts(slot,d.id)){take(d,slot);return}
  const target=firstTray(d.id)
  if(target>=0||(!hasLives()&&dest!==$('basket'))){
   removeDrop(d)
   streak=0;render()
   setStatus(target<0?translate('Zieh den Fund in den Korb.'):translate('Versuch es bei ')+RECIPES[target].title+'!',true)
   return
  }
 }
 take(d)
}
function take(d,slot){
 if(mirror()){
  if(!finished&&drops.includes(d)&&!inactive())match.send({type:'catch',num:d.num})
  return
 }
 applyCatch(d,slot)
 if(mode==='coop'&&match&&!finished)match.sync()
}
function applyCatch(d,slot){
 if(finished||!drops.includes(d))return
 if(d.id==='heart'){
  removeDrop(d)
  const healed=lives<maxLives()
  if(healed)lives++
  if(activeGoal()?.id==='hearts'){
   heartsCaught++
   updateTasks()
   render()
  }
  hud()
  sound(healed)
  if(endPending){showEnd();return}
  setStatus(healed?translate('Ein Leben zurück!'):translate('Alle Leben voll!'))
  return
 }
 if(d.id==='glass'){
  removeDrop(d)
  sound()
  setStatus(translate('Glas gerettet!'))
  return
 }
 if(full())return
 removeDrop(d)
 if(d.id==='bird'){sound();slow=5000;$('garden').classList.toggle('slow',true);setStatus(translate('Woodstock gefangen! 5 Sekunden Zeitlupe.'));return}
 board[0]=d.id;collect(0,slot)
}
let framePending=false
function inactive(){
 return finished||match?.paused||document.hidden||document.querySelector('dialog[open]')
}
function suspendPlay(){
 last=null
 for(const pointerId of holds.keys())cancelHold({pointerId})
}
function schedulePlay(){
 if(framePending||inactive())return
 framePending=true
 requestAnimationFrame(function frame(t){
  if(!tick(t))framePending=false
  else requestAnimationFrame(frame)
 })
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspendPlay()
 else schedulePlay()
})
// Native close also fires on Escape and Android Back. A nested dialog
// closing must not resume play while the pause dialog remains open.
document.addEventListener('close',schedulePlay,true)
function tick(t){
 if(inactive()){suspendPlay();return}
 if(last===null)last=t
 const elapsed=Math.max(0,t-last)
 const delta=Math.min(60,elapsed)
 last=t
 if(mirror()){
  clock=Math.min(match.anchor+300*match.rate,clock+delta*match.rate)
  for(const d of drops)placeDrop(d)
  return true
 }
 const slowed=Math.min(slow,delta)
 if(slow){slow-=slowed;if(!slow)$('garden').classList.remove('slow')}
 activeTime+=delta
 clock+=(delta-slowed*.65)*speed()
 while(clock>=next){spawn(next);next+=dropInterval}
 for(let d of drops){
 if(d.pressed)continue
 const progress=(clock-d.born)/fallDuration
 if(progress>=1){
  removeDrop(d)
  if(d.id==='glass'&&hasLives()){
   lives--
   glassBreak(d.glass)
   if(mode==='coop')match?.send({type:'break',glass:d.glass})
   setStatus(translate('Glas zerbrochen! −1 Leben'),true)
   hud()
   if(!lives){finished=true;holds.clear();showEnd();return}
  }
 }else placeDrop(d)
 }
 if(mode==='coop'&&match&&t-match.lastSync>=180){match.lastSync=t;match.sync()}
 return true
}
function placeDrop(d){
 const y=(clock-d.born)/fallDuration*(fieldHeight+dropHeight)-dropHeight
 d.el.style.transform='translate3d(-50%,'+y+'px,0)'
}
function renderRecipes(){$('recipes').innerHTML=RECIPES.map((r,slot)=>{let count=found[slot].size,done=count===r.needs.length;return '<article class="recipe '+(done?'complete':'')+'" style="--dishcolor:'+r.color+'"><div class="recipe-head"><div class="dish-icon">'+'<img class="dish-art" src="assets/'+r.id+'.png" alt="">'+'</div><div class="recipe-info"><h3>'+r.title+'</h3>'+tier(r)+'</div><span class="pill">'+(done?'<i class="dish-ready" role="img" aria-label="'+translate('Fertig')+'"></i>' :count+'/'+r.needs.length)+'</span></div><div class="slots '+(r.needs.length>3?'many':'')+'">'+r.needs.map(id=>'<div class="slot '+(found[slot].has(id)?'filled':'')+'" title="'+ITEMS[id].name+'"><span class="item-emoji">'+itemArt(id)+'</span><small>'+ITEMS[id].name+'</small></div>').join('')+'</div></article>'}).join('')}
function renderBasket(){$('garden').classList.toggle('locked',full());$('clearBtn').classList.toggle('urgent',full());$('clearBtn').disabled=!basket.length||finished;$('basketCount').textContent=basket.length+'/5';$('basket').innerHTML=Array.from({length:5},(_,i)=>'<div class="basket-slot '+(basket[i]?'is-filled':'')+'"'+(basket[i]?' title="'+ITEMS[basket[i]].name+'"':'')+'>'+ (basket[i]?itemArt(basket[i]):'')+'</div>').join('')}
function render(){renderRecipes();renderBasket();renderAlbumCount();const n=completed(),free=!loveRun()
 const goal=activeGoal()
 $('progressName').textContent=goal?goal.name:translate('Gerichte fertig')
 $('progressText').textContent=goal?goal.value()+' / '+goal.limit:free?String(n):n+' / '+RECIPES.length
 const ratio=goal?goal.value()/goal.limit:free?Math.max(...RECIPES.map((r,k)=>found[k].size/r.needs.length)):n/RECIPES.length
 $('progressBar').style.width=ratio*100+'%'
 $('trayHelp').textContent=free?translate('Fertige Gerichte machen Platz für neue.'):translate('Fülle alle drei Tabletts.')
 $('hint').textContent=loveRun()?translate('Nur Pierogi-Zutaten und Gläser fangen!'):translate('Fünf Socken bringen 250 Punkte. Einen gemischten Korb musst du selbst leeren.')
}
function collect(i,slot){
 if(finished||!board[i]||full())return
 const id=board[i],item=ITEMS[id]
 slot=slot??firstTray(id)
 if(slot>=0&&accepts(slot,id)){
  const target=RECIPES[slot]
  board[i]=null
  found[slot].add(id)
  correct++
  setStatus(item.name+translate(' für ')+target.title+'!')
  if(found[slot].size===target.needs.length){
   served++;streak++
   if(mode==='free')recent.push({r:target,fresh:false})
   else unlock(target)
   if(!loveRun()){
    replaceTray(slot)
    setStatus(target.title+translate(' fertig! Neu: ')+RECIPES[slot].title)
   }else if(completed()===RECIPES.length){finished=true;endPending=true}
  }
 }
 else {
  board[i]=null
  if(id==='sock')socksCaught++;else streak=0
  basket.push(id)
  const lostLife=hasLives()&&id!=='sock'&&firstTray(id)<0
  if(lostLife){
   lives--
   if(lives===0){finished=true;endPending=true;holds.clear()}
  }
  if(basket.length===5&&basket.every(x=>x==='sock')){
   bonus+=SOCK_BONUS
   recent.push({r:SOCKS,fresh:false})
   basket=[];puff()
   setStatus(translate('Sockenalarm! +')+SOCK_BONUS+translate(' Punkte'))
  }else if(lostLife)setStatus(item.name+translate(' im Korb · −1 Leben'),true,true)
  else if(full())setStatus()
  else if(id==='sock')setStatus(translate('Socken: ')+basket.filter(x=>x==='sock').length+translate(' von 5'))
  else setStatus(item.name+translate(' landet im Korb.'))
 }
 sound(recent.length>0);updateTasks();hud()
 render();if(endPending)showEnd();else if(recent.length)showReward();
}
let prizeTimer
function hidePrize(){clearTimeout(prizeTimer);$('prize').hidden=true}
function showReward(){
 const {r,fresh}=recent.shift()
 if(mode==='coop'&&match?.host)match.send({type:'reward',id:r.id})
 $('rewardImage').src='assets/'+r.id+'.png'
 $('rewardImage').alt=r.reward
 $('fresh').textContent=fresh?translate('Neuer Sticker freigeschaltet!'):''
 $('prize').hidden=false
 clearTimeout(prizeTimer)
 prizeTimer=setTimeout(hidePrize,4300)
}
function showEnd(){
 const lost=hasLives()&&lives===0
 const final=lost?{r:{id:'sandwich',reward:translate('Woodstock im Sandwich')}}:recent.shift()
 const picture=$('endPicture')
 const badge=activeGoal()&&!lost&&selectedGoal.value()>=selectedGoal.limit
 picture.src=badge?'assets/'+selectedGoal.id+'.svg':'assets/'+(final?.r.id||'chefs')+'.png'
 picture.alt=badge?selectedGoal.name:final?.r.reward||translate('Die beiden Köche')
 $('finalNew').textContent=[badge&&newMedal?translate('Neues Abzeichen freigeschaltet!'):'',final?.fresh?translate('Neuer Sticker freigeschaltet!'):''].filter(Boolean).join(' ')
 hidePrize()
 $('endTitle').textContent=translate('Bon appétit!');$('endText').textContent=translate('Alle drei Gerichte sind fertig!');result();$('endDialog').showModal();endPending=false;}
let albumSummary=''
function openAlbum(challenges=false){
 const recipes=COOKBOOK.map(r=>({...r,known:album.has(r.id),src:'assets/'+r.id+'.png'}))
 const awards=goals.map(g=>({id:g.id,title:g.name,reward:g.name,desc:g.desc,known:medals.has(g.id),src:'assets/'+g.id+'.svg'}))
 const count=list=>list.filter(r=>r.known).length
 const entries=challenges?awards:recipes
 $('recipeCount').textContent=count(recipes)+' / '+recipes.length
 $('badgeCount').textContent=count(awards)+' / '+awards.length
 $('recipesTab').setAttribute('aria-pressed',String(!challenges))
 $('badgesTab').setAttribute('aria-pressed',String(challenges))
 albumSummary=count(entries)+translate(' von ')+entries.length+translate(' gesammelt')+(count(entries)?translate(' · Zum Abspielen antippen'):'')
 $('summary').textContent=albumSummary
 $('search').value=''
 $('albumGrid').innerHTML=entries.sort((a,b)=>Number(b.known)-Number(a.known)).map(r=>{
  const ingredients=(r.needs||[]).map(id=>ITEMS[id].name).join(' · ')
  const art=r.known?'<img src="'+r.src+'" alt="" draggable="false">':'<div class="locked-art" aria-hidden="true"></div>'
  const card=r.known?'<button type="button" class="album-card" aria-label="'+r.reward+translate(' – erneut abspielen')+'">':'<div class="album-card">'
  return card+art+'<strong>'+(r.known?r.reward:r.title)+'</strong><span>'+(r.needs&&!r.known?translate('Noch gesperrt'):ingredients||r.desc)+'</span>'+tier(r,true)+(r.known?'</button>':'</div>')
 }).join('')
 if(!$('albumDialog').open)$('albumDialog').showModal()
 $('albumDialog').scrollTop=0
}
$('collection').onclick=$('recipesTab').onclick=()=>openAlbum()
$('badgesTab').onclick=()=>openAlbum(true)
$('search').oninput=()=>{
 let n=0
 for(const card of $('albumGrid').children){
 const match=card.textContent.toLowerCase().includes($('search').value.trim().toLowerCase())
 card.style.display=match?'':'none'
 if(match)n++
 }
 $('summary').textContent=n?albumSummary:translate('Keine passenden Sticker gefunden.')
}
function closeAlbum(){$('albumDialog').close();}
$('clearBtn').addEventListener('click',()=>{
 if(finished||!basket.length)return
 if(mirror()){match.send({type:'empty',revision:match.revision});return}
 basket=[]
 puff();renderBasket()
 setStatus(translate('Fundkorb geleert!'))
 if(mode==='coop')match?.sync()
})
$('albumClose').addEventListener('click',closeAlbum);$('albumDone').addEventListener('click',closeAlbum);
$('nextRound').addEventListener('click',()=>{if(paired()){home();$('multi').click()}else begin(mode)});
$('resetBtn').addEventListener('click',()=>{if(finished)return;suspendPlay();$('resetDialog').showModal()});
$('confirmReset').addEventListener('click',()=>{$('resetDialog').close();begin('free')});$('cancelReset').addEventListener('click',()=>$('resetDialog').close());
$('albumDialog').addEventListener('cancel',e=>{e.preventDefault();closeAlbum()});$('endDialog').addEventListener('cancel',e=>{e.preventDefault()});
finished=true;
