let mode='free',seed=1,state=1
function randomDraw(){
 state=(Math.imul(1664525,state)+1013904223)>>>0
 return state/4294967296
}
function points(){return correct*100+bonus}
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
 if(hasLives()&&meter.shownLives!==lives+'/'+maxLives()){
  meter.shownLives=lives+'/'+maxLives()
  meter.innerHTML=Array.from({length:maxLives()},(_,i)=>'<i class="'+(i<lives?'life':'lost')+'" aria-hidden="true"></i>').join('')
  meter.setAttribute('role','img')
  meter.setAttribute('aria-label',translate('Leben')+': '+lives+'/'+maxLives())
 }
 const label=(hasLives()?'':translate('Freies Spiel · '))+points()+translate(' Pkt.')
 if(mode==='versus')match?.publish()
 if($('roundLabel').textContent!==label)$('roundLabel').textContent=label
}
function screen(id){for(const key of ['choices','duel'])$(key).hidden=key!==id}
function home(){
 match?.close()
 match=null
 $('otherScore').hidden=true
 $('watch').hidden=true
 $('startCooking').disabled=false
 $('startCooking').textContent=translate('Runde starten')
 finished=true;holds.clear()
 $('gameScreen').hidden=true
 hidePrize()
 drops=[];deck=[];board=[];basket=[];found=[];served=0;recent=[];endPending=false
 for(const id of ['board','basket','recipes'])$(id).innerHTML=''
 $('garden').classList.remove('slow')
 $('menu').scrollTop=0
 for(const d of ['guide','pause','endDialog','roundPreview','remotePause'])if($(d).open)$(d).close()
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
 prepareAudio();mode=m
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
 $('previewMode').textContent=translate('ÜBERLEBEN · 3 LEBEN')
 $('previewRule').textContent=translate('Das Tempo steigt. Jede überzählige Zutat kostet ein Leben und landet im Korb. Socken sind sicher.')
 if(activeGoal()){
  $('previewMode').textContent=selectedGoal.name+' · '+translate('3 Leben')
  $('previewRule').textContent=selectedGoal.desc+' '+$('previewRule').textContent
 }
 if(loveRun())$('previewRule').textContent=selectedGoal.desc
 if(paired()){
  $('previewMode').textContent=mode==='coop'?translate('Koop · 5 gemeinsame Leben'):translate('1v1 · Je 3 Leben')
  $('previewRule').textContent=translate(mode==='coop'?'Tippt gemeinsam auf Zutaten. Ihr teilt euch Rezepte, Korb und Punkte.':'Gleiche Rezeptfolge, getrennte Punkte. Wenn beide ausgeschieden sind, gewinnt die höhere Punktzahl.')+' '+$('previewRule').textContent
  $('startCooking').textContent=translate('Bereit')
  $('otherScore').hidden=mode!=='versus'
  match.paint()
 }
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
 if(paired()){match.ready();return}
 $('roundPreview').close()
 last=performance.now()
 schedulePlay()
}
$('previewBack').onclick=home
$('roundPreview').oncancel=e=>{e.preventDefault();home()}
function result(){
 const score=points()
 $('recordResult').hidden=mode!=='solo'
 $('nextRound').textContent=translate('Noch eine Runde')
 if(paired()){
  $('nextRound').textContent=translate('Küchenduell')
  $('endTitle').textContent=translate(mode==='coop'?'Keine Leben mehr!':score===match.other.score?'Unentschieden!':score>match.other.score?'Du gewinnst!':'Dein Gegenüber gewinnt!')
  $('endText').textContent=score+translate(' Punkte')+(mode==='coop'?' · '+translate('Gerichte fertig')+' '+served:translate(' · Gegenseite: ')+match.other.score+translate(' Punkte'))
  return
 }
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
}
$('solo').onclick=()=>begin('solo')
$('free').onclick=()=>begin('free')
$('home').onclick=$('quit').onclick=home
$('menu').oncancel=e=>e.preventDefault()
$('pauseBtn').onclick=()=>{if(!finished){match?.pause(true);suspendPlay();$('goalProgress').innerHTML=activeGoal()?'<div class="goal">'+goalCard(selectedGoal,true)+'</div>':'';$('pause').showModal()}}
$('resume').onclick=()=>{$('pause').close();match?.pause(false)}
$('pause').oncancel=e=>{e.preventDefault();$('resume').onclick()}
$('guideBtn').onclick=$('rules').onclick=()=>{
 $('guide').showModal()
 $('guide').scrollTop=0
}
$('closeGuide').onclick=$('okGuide').onclick=()=>$('guide').close()
initExtras();displayBest();renderAlbumCount();home()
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
