let mode='free',seed=1,state=1,remaining=60000,opponent=null
function randomDraw(){
 state=(Math.imul(1664525,state)+1013904223)>>>0
 return state/4294967296
}
function points(){return correct*100+bonus+(timed()&&completed()===RECIPES.length?Math.floor(remaining/1000)*10:0)}
function savedBest(){
 const value=Number(pref('survivalBest'))
 return Number.isSafeInteger(value)&&value>0?value:0
}
let best=savedBest(),roundBest=best
function displayBest(){
 $('survivalBest').textContent=translate('Rekord')+' · '+best+translate(' Pkt.')
}
function hud(){
 if(mode==='solo'&&points()>best){
  best=Math.max(points(),savedBest())
  remember('survivalBest',String(best))
  displayBest()
 }
 const meter=$('livesArt')
 if(meter.hidden!==(!hasLives()))meter.hidden=!hasLives()
 if(hasLives()&&meter.shownLives!==lives){
  meter.shownLives=lives
  meter.innerHTML=Array.from({length:3},(_,i)=>'<i class="'+(i<lives?'life':'lost')+'" aria-hidden="true"></i>').join('')
  meter.setAttribute('role','img')
  meter.setAttribute('aria-label',translate('Leben')+': '+lives+'/3')
 }
 const label=hasLives()?''+(correct*100+bonus)+translate(' Pkt.'):mode==='free'?translate('Freies Spiel · ')+(correct*100+bonus)+translate(' Pkt.'):Math.ceil(remaining/1000)+' s · '+(correct*100+bonus)+translate(' Pkt.')
 if($('roundLabel').textContent!==label)$('roundLabel').textContent=label
}
function screen(id){for(const key of ['choices','duel','challenge'])$(key).hidden=key!==id}
function home(){
 finished=true;holds.clear()
 $('gameScreen').hidden=true
 hidePrize()
 drops=[];deck=[];board=[];basket=[];found=[];served=0;recent=[];endPending=false
 for(const id of ['board','basket','recipes'])$(id).innerHTML=''
 $('garden').classList.remove('slow')
 $('menu').scrollTop=0
 for(const d of ['pause','endDialog','roundPreview'])if($(d).open)$(d).close()
 screen('choices');if(!$('menu').open)$('menu').showModal()
}
function updateTempo(){
 const text=practiceSpeed.toLocaleString(language)+'×'
 $('tempoValue').textContent=text
 $('tempo').setAttribute('aria-valuetext',text)
}
$('tempo').oninput=()=>{
 practiceSpeed=Math.max(.5,Math.min(4,Number($('tempo').value)||1))
 updateTempo()
}
function begin(m,other=null){
 prepareAudio();mode=m;opponent=other
 $('tempoBox').hidden=m!=='free'
 if(m==='free'){$('tempo').value=String(practiceSpeed);updateTempo()}
 if(m==='solo'){best=Math.max(best,savedBest());roundBest=best}
 seed=other?.seed??crypto.getRandomValues(new Uint32Array(1))[0]
 if($('menu').open)$('menu').close()
 if($('endDialog').open)$('endDialog').close()
 $('gameScreen').hidden=false
 window.scrollTo?.(0,0)
 fieldHeight=field.clientHeight
 resizeDrops(field.clientWidth)
 startRound()
 if(mode==='free'){schedulePlay();return}
 $('previewMode').textContent=timed()?translate('60 SEKUNDEN'):translate('ÜBERLEBEN · 3 LEBEN')
 $('previewRule').textContent=timed()?translate('Koche alle drei Gerichte vor Ablauf der Zeit.'):translate('Das Tempo steigt. Jede überzählige Zutat kostet ein Leben und landet im Korb. Socken sind sicher.')
 if(activeGoal()){
  $('previewMode').textContent=selectedGoal.name+' · '+translate('3 Leben')
  $('previewRule').textContent=selectedGoal.desc+' '+$('previewRule').textContent
 }
 if(loveRun())$('previewRule').textContent=selectedGoal.desc
 if(hasLives())$('previewRule').textContent+=' '+translate('Jedes verpasste Glas kostet ein Leben.')
 $('previewList').innerHTML=RECIPES.map(r=>
  '<article><img src="assets/'+r.id+'.png" alt=""><div><h3>'+r.title+'</h3>'+tier(r,true)+
  '<div class="preview-items" role="img" aria-label="'+r.needs.map(id=>ITEMS[id].name).join(', ')+'">'+r.needs.map(itemArt).join('')+'</div></div></article>'
 ).join('')
 $('roundPreview').showModal()
 $('roundPreview').scrollTop=0
}
$('startCooking').onclick=()=>{
 if(!$('roundPreview').open)return
 $('roundPreview').close()
 last=performance.now()
 schedulePlay()
}
$('previewBack').onclick=home
$('roundPreview').oncancel=e=>{e.preventDefault();home()}
function parseInvite(value){
 try{
 const u=new URL(value)
 if(u.origin!==location.origin||u.pathname!==location.pathname)return null
 const match=/^#duel([12])=(\d{1,10})-(\d{1,4})$/.exec(u.hash)
 if(!match)return null
 const [,version,roundSeed,score]=match.map(Number)
 if(roundSeed>4294967295||score>COOKBOOK.map(r=>r.needs.length).sort((a,b)=>b-a).slice(0,3).reduce((sum,n)=>sum+100*n,600)+4*SOCK_BONUS||score%10)return null
 return {version,seed:roundSeed,score}
 }catch{return null}
}
function invite(other){
 if(!other){$('error').textContent=translate('Bitte füge einen gültigen Duell-Link ein.');return}
 screen('challenge');$('target').textContent=translate('Schaffst du mehr als ')+other.score+translate(' Punkte? Du hast 60 Sekunden und dieselbe Zutatenfolge.')
 $('accept').onclick=()=>begin('guest',other)
}
function result(){
 const score=points(),duel=mode==='host'||mode==='guest'
 $('recordResult').hidden=mode!=='solo'
 $('sharing').hidden=!duel
 $('shareStatus').textContent=''
 $('pass').hidden=mode!=='host'
 $('nextRound').textContent=duel?translate('Neues Duell'):translate('Noch eine Runde')
 if(activeGoal()){
  const won=lives>0&&selectedGoal.value()>=selectedGoal.limit
  $('endTitle').textContent=won?translate('Aufgabe geschafft!'):translate('Keine Leben mehr!')
  $('endText').textContent=selectedGoal.name+' · '+selectedGoal.value()+' / '+selectedGoal.limit+' · '+score+translate(' Punkte')
  $('nextRound').textContent=translate('Erneut versuchen')
  if(won)$('nextRound').textContent=translate('Noch einmal spielen')
  return
 }
 if(mode==='solo'){
  $('recordResult').textContent=(score>roundBest&&score===best?translate('Neuer Rekord!'):translate('Rekord'))+' · '+best+translate(' Pkt.')
  $('endTitle').textContent=translate('Keine Leben mehr!')
  $('endText').textContent=score+translate(' Punkte · ')+counted(served,' Gerichte · ')+counted(socksCaught,' Socken')
  return
 }
 if(mode==='free'){$('endText').textContent=translate('Alle drei Gerichte sind fertig!')+' '+score+translate(' Punkte')+translate(' · davon ')+bonus+translate(' Punkte Sockenbonus');return}
 if(!remaining)$('endTitle').textContent=translate('Zeit ist um!')
 $('endText').textContent=score+translate(' Punkte · ')+completed()+translate(' von ')+RECIPES.length+translate(' Gerichten · ')+Math.floor(remaining/1000)+translate(' s übrig')+(bonus?translate(' · davon ')+bonus+translate(' Punkte Sockenbonus'):'')
 if(opponent){
 $('endTitle').textContent=score===opponent.score?translate('Unentschieden!'):score>opponent.score?translate('Du gewinnst!'):translate('Dein Gegenüber gewinnt!')
 $('endText').textContent+=translate(' · Gegenseite: ')+opponent.score+translate(' Punkte')
 }
 if(!duel)return
 const url=new URL(location.pathname,location.origin)
 const version=opponent?.version??2
 url.hash='duel'+version+'='+seed+'-'+score
 $('link').value=url.href
 $('pass').onclick=()=>{ home();invite({seed,score,version}) }
 $('share').textContent=opponent?translate('Revanche teilen'):translate('Einladung teilen')
 $('share').onclick=async()=>{
 try{if(navigator.share){await navigator.share({title:translate('Küchenduell'),text:score+translate(' Punkte – schaffst du mehr?'),url:url.href});return}
 await navigator.clipboard.writeText(url.href);$('shareStatus').textContent=translate('Link kopiert.')
 }catch(e){if(e.name!=='AbortError'){$('link').select();$('shareStatus').textContent=translate('Bitte kopiere den markierten Link.')}}
 }
}
$('solo').onclick=()=>begin('solo')
$('free').onclick=()=>begin('free')
$('multi').onclick=()=>screen('duel')
$('host').onclick=()=>begin('host')
$('joinBtn').onclick=()=>invite(parseInvite($('joinUrl').value.trim()))
$('back').onclick=$('decline').onclick=()=>screen('choices')
$('home').onclick=$('quit').onclick=home
$('menu').oncancel=e=>e.preventDefault()
$('pauseBtn').onclick=()=>{if(!finished){suspendPlay();$('goalProgress').innerHTML=activeGoal()?'<div class="goal">'+goalCard(selectedGoal,true)+'</div>':'';$('pause').showModal()}}
$('resume').onclick=()=>$('pause').close()
$('guideBtn').onclick=$('rules').onclick=()=>{
 $('guide').showModal()
 $('guide').scrollTop=0
}
$('closeGuide').onclick=$('okGuide').onclick=()=>$('guide').close()
function route(){
 const other=parseInvite(location.href)
 if(other){home();invite(other);history.replaceState(null,'',location.pathname+location.search)}
}
initExtras();displayBest();renderAlbumCount();home();route()
window.addEventListener('hashchange',()=>{if($('menu').open)route()})
$('cookbook').innerHTML=COOKBOOK.map(r=>
 '<li><strong>'+r.title+'</strong><div>'+r.needs.map(id=>
  '<span>'+itemArt(id)+ITEMS[id].name+'</span>'
 ).join('')+'</div></li>'
).join('')

$('shareGame').onclick=async()=>{
 const url='https://ichthys-arcade.github.io/kuechenzauber/'
 const note=$('gameShareNotice'),input=$('gameShareLink')
 note.textContent=''
 input.hidden=true
 if(navigator.share){
  try{await navigator.share({title:'Küchenzauber',url});return}
  catch(error){if(error.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(url)
  note.textContent=translate('Link kopiert.')
 }catch{
  input.value=url
  input.hidden=false
  input.focus()
  input.select()
  note.textContent=translate('Bitte kopiere den markierten Link.')
 }
}
