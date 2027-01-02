'use strict'
// Non-trickle WebRTC, one bidirectional data channel, no media or ICE services.
// Encode just the negotiated data-channel fields so codes fit phone screens.
function linkFor(desc,kind,token,seed){
 const lines=desc.sdp.split(/\r?\n/)
 const attr=name=>lines.find(l=>l.startsWith('a='+name+':'))?.slice(name.length+3)
 const candidates=lines.filter(l=>l.startsWith('a=candidate:')).map(l=>l.trim().split(/\s+/))
  .filter(c=>c[2].toLowerCase()==='udp'&&c[7]==='host')
  .map(c=>[c[4],Number(c[5]),Number(c[3])]).slice(0,8)
 if(!candidates.length)throw Error('no local candidates')
 const data=[desc.type,kind,token,seed,attr('mid'),attr('ice-ufrag'),attr('ice-pwd'),
  attr('fingerprint')?.split(' ')[1].replaceAll(':',''),attr('setup'),Number(attr('sctp-port')),candidates]
 const hash=btoa(JSON.stringify(data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 const link=location.origin+location.pathname+'#kz3='+hash
 readPair(link)
 return link
}
function readPair(text){
 const u=new URL(text)
 const reject=()=>{throw Error('invalid invitation')}
 if(u.origin!==location.origin||u.pathname!==location.pathname||!/^#kz3=[a-zA-Z0-9_-]{1,2600}$/.test(u.hash))reject()
 const [type,kind,token,seed,mid,user,pwd,fp,setup,port,candidates]=JSON.parse(atob(u.hash.slice(5).replaceAll('-','+').replaceAll('_','/')))
 const test=(v,re)=>typeof v==='string'&&re.test(v)&&!/[\r\n]/.test(v)
 if(!['offer','answer'].includes(type)||!['coop','versus'].includes(kind)||!test(token,/^[a-f0-9]{24}$/)||
  !validCount(seed,4294967295)||!test(mid,/^[a-zA-Z0-9_-]{1,32}$/)||
  !test(user,/^[a-zA-Z0-9+/]{4,256}$/)||!test(pwd,/^[a-zA-Z0-9+/]{22,256}$/)||
  !test(fp,/^[0-9a-fA-F]{64}$/)||!(type==='offer'?setup==='actpass':['active','passive'].includes(setup))||
  !validCount(port,65535)||!port||!Array.isArray(candidates)||!candidates.length||candidates.length>8)reject()
 const s=['v=0','o=- 123456789 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE '+mid,
  'm=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0','a=mid:'+mid,
  'a=ice-ufrag:'+user,'a=ice-pwd:'+pwd,'a=fingerprint:sha-256 '+fp.match(/../g).join(':'),
  'a=setup:'+setup,'a=sctp-port:'+port,'a=max-message-size:65536']
 candidates.forEach(([addr,p,priority],i)=>{
  if(!test(addr,/^(?:[\da-fA-F:]{2,45}|(?:\d{1,3}\.){3}\d{1,3}|[\w-]{1,64}\.local)$/)||
    !validCount(p,65535)||p<1024||!validCount(priority,2147483647))reject()
  s.push('a=candidate:'+(i+1)+' 1 udp '+priority+' '+addr+' '+p+' typ host')
 })
 s.push('a=end-of-candidates','')
 return {kind,token,seed,desc:{type,sdp:s.join('\r\n')}}
}
function drawCode(url){
 const qr=new KitchenQR(0,1)
 qr.addData(url);qr.make()
 const c=$('pairQR'),scale=6,n=qr.getModuleCount()
 c.height=c.width=(n+8)*scale
 const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
 g.fillStyle='#102f29'
 for(let r=0;r<n;r++)for(let j=0;j<n;j++)if(qr.isDark(r,j))g.fillRect((j+4)*scale,(r+4)*scale,scale,scale)
}
// Some browsers report candidates in events before updating localDescription.
function gather(pc,ice){

 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>done(),5000)
  function done(){
   clearTimeout(timer)
   pc.onicegatheringstatechange=null
   pc.onicecandidate=null
   const desc=pc.localDescription
   if(!desc)return reject(Error('no local candidates'))
   const lines=new Set(desc.sdp.trim().split(/\r?\n/))
   for(const candidate of ice)lines.add('a='+candidate)
   resolve({type:desc.type,sdp:[...lines].join('\r\n')})
  }
  pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
  if(pc.iceGatheringState==='complete')done()
 })
}
let room=null
let bus=null
try{bus=new BroadcastChannel('kuechenzauber.pair.v3')}catch{}
const say=key=>{$('pairNote').textContent=translate(key)}
function disposeRoom(){
 resetJoin()
 const old=room
 room=null
 clearTimeout(old?.timer)
 old?.pc.close()
 $('outLink').value=$('inLink').value=''
 $('pairQR').width=1
 $('pairBox').hidden=true
 $('pairModes').hidden=false
 $('joinPanel').hidden=false
 $('joinBtn').disabled=false
 $('pairLabel').textContent=translate('Einladungslink')
 $('language').disabled=false
}
function lobby(message=''){
 disposeRoom()
 screen('duel')
 $('menu').scrollTop=0
 say(message)
}
const failed='Keine direkte Verbindung. Prüft das WLAN und erstellt eine neue Einladung.'
function disconnected(r){
 if(room!==r||match?.ended)return
 const playing=!!match
 if(playing)home()
 lobby(playing?'Verbindung getrennt. Die Runde wurde beendet.':failed)
}
function timeout(r,ms){
 clearTimeout(r.timer)
 r.timer=setTimeout(()=>disconnected(r),ms)
}
function wire(r,ch){
 if(room!==r||r.channel||ch.label!=='kz3'){ch.close();return}
 r.channel=ch
 ch.onclose=()=>disconnected(r)
 ch.onerror=()=>disconnected(r)
 ch.onopen=()=>{
  if(room!==r||match)return
  clearTimeout(r.timer)
  for(const id of ['guide','goals'])if($(id).open)$(id).close()
  $('outLink').value=$('inLink').value=''
  $('pairQR').width=1
  $('language').disabled=false
  startMatch(ch,r.host,r.kind,r.seed,disposeRoom)
 }
 if(ch.readyState==='open')ch.onopen()
}
async function connect(kind,invite){
 disposeRoom()
 screen('duel')
 $('pairModes').hidden=$('joinPanel').hidden=true
 $('language').disabled=true
 say('Verbindung wird vorbereitet …')
 if(!window.RTCPeerConnection){lobby('Dieser Browser unterstützt keine direkten WebRTC-Verbindungen.');return}
 let r,stage='setup'
 try{
  const pc=new RTCPeerConnection({iceServers:[]})
  const ice=new Set()
  pc.onicecandidate=e=>{if(e.candidate?.candidate)ice.add(e.candidate.candidate)}
  const random=crypto.getRandomValues(new Uint32Array(4))
  r=room={pc,kind,host:!invite,seed:invite?.seed??random[0],token:invite?.token??Array.from(random.slice(1),n=>n.toString(16).padStart(8,'0')).join('')}
  timeout(r,180000)
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')disconnected(r)}
  if(invite){
   pc.ondatachannel=e=>wire(r,e.channel)
   await pc.setRemoteDescription(invite.desc)
   await pc.setLocalDescription(await pc.createAnswer())
  }else{
   wire(r,pc.createDataChannel('kz3'))
   await pc.setLocalDescription(await pc.createOffer())
  }
  const desc=await gather(pc,ice)
  stage='encode'
  if(room!==r||match)return
  const link=linkFor(desc,kind,r.token,r.seed)
  $('outLink').value=link
  $('pairTitle').textContent=translate(invite?'2 · Antwort zurücksenden':'1 · Einladung teilen')
  $('pairHelp').textContent=translate(invite?'Zeige diesen Code dem ersten Gerät oder sende den Antwortlink zurück. Lass diese Seite geöffnet.':'Teile den Link oder lass den Code scannen. Öffne danach die Antwort auf diesem Gerät oder füge sie unten ein.')
  $('pairBox').hidden=false
  $('pairLabel').textContent=translate('Antwortlink')
  $('joinBtn').textContent=translate('Verbinden')
  $('joinPanel').hidden=!!invite
  $('pairQR').hidden=false
  try{drawCode(link)}catch{$('pairQR').hidden=true}
  say(invite?'Warte auf die Verbindung …':'Warte auf die Antwort …')
 }catch(error){
  if(r&&room!==r)return
  if(error.message==='no local candidates')lobby('Der Browser meldet keine lokale Netzwerkadresse. Prüfe den Zugriff auf das lokale Netzwerk oder probiere einen anderen Browser im selben WLAN.')
  else if(stage==='encode'||error.name==='OperationError')lobby('Die Verbindungsdaten sind nicht kompatibel. Nutzt auf beiden Geräten die aktuelle Version.')
  else lobby('Der Browser konnte die Verbindung nicht vorbereiten. Öffne das Spiel direkt im Browser.')
 }
}
async function answer(info){
 const r=room
 if(!r?.host||r.token!==info.token||r.kind!==info.kind||r.seed!==info.seed||r.accepting)return
 r.accepting=true
 try{
  await r.pc.setRemoteDescription(info.desc)
  if(room!==r||match)return
  timeout(r,25000)
  $('pairBox').hidden=$('joinPanel').hidden=true
  say('Warte auf die Verbindung …')
 }catch{if(room===r)lobby(failed)}
}
const localInvites=new Set()
function openLink(value){
 let info
 try{info=readPair(value.trim())}catch{say('Ungültiger Link. Bitte erneut kopieren.');return}
 if(info.desc.type==='answer'){
  if(room?.host&&info.token===room.token&&info.kind===room.kind&&info.seed===room.seed){answer(info);return}
  if(room){say('Diese Antwort passt nicht zur Einladung.');return}
  lobby('Kopiere den Antwortlink und füge ihn im ursprünglichen Fenster ein.')
  $('inLink').value=value
  $('inLink').select()
  $('pairLabel').textContent=translate('Antwortlink')
  $('pairModes').hidden=$('joinBtn').hidden=true
  bus?.postMessage({reply:value})
  return
 }
 if(room){say('Bitte den Antwortlink vom zweiten Gerät einfügen.');return}
 $('pairModes').hidden=true
 $('inLink').value=value
 $('joinBtn').disabled=!!bus
 if(bus)setTimeout(()=>{if(!room&&$('inLink').value===value&&!localInvites.has(info.token))$('joinBtn').disabled=false},350)
 $('joinBtn').textContent=translate('Beitreten')+' · '+(info.kind==='coop'?translate('Koop'):'1v1')
 say('Nur Einladungen von vertrauten Personen annehmen.')
 $('joinBtn').onclick=()=>{
  if($('inLink').value!==value){resetJoin();openLink($('inLink').value);return}
  connect(info.kind,info)
 }
 bus?.postMessage({check:info.token})
}
function resetJoin(){
 $('joinBtn').disabled=false
 $('joinBtn').hidden=false
 $('joinBtn').textContent=translate('Einladung öffnen')
 $('joinBtn').onclick=()=>openLink($('inLink').value)
}
if(bus)bus.onmessage=({data})=>{
 if(data?.check&&room?.host&&room.token===data.check)bus.postMessage({local:data.check})
 if(data?.local&&!room){
  try{if(readPair($('inLink').value).token===data.local){localInvites.add(data.local);$('joinBtn').disabled=true;say('Bitte auf einem zweiten Gerät öffnen.')}}catch{}
 }
 if(data?.reply&&room?.host&&!match){
  try{
   const info=readPair(data.reply)
   if(info.token===room.token&&info.desc.type==='answer'){
    bus.postMessage({received:info.token})
    answer(info)
   }
  }catch{}
 }
 if(data?.received&&!room){
  try{if(readPair($('inLink').value).token===data.received){
   $('joinPanel').hidden=true
   say('Antwort übertragen. Wechsle zurück zum ursprünglichen Fenster.')
  }}catch{}
 }
}
function pairRoute(){
 if(!/^#(?:kz3=|duel[12]=)/.test(location.hash)||!$('menu').open)return
 const url=location.href
 history.replaceState(null,'',location.pathname+location.search)
 if(match)return
 if(!room)lobby()
 openLink(url)
}
$('inLink').oninput=()=>{
 if(!room&&!$('joinBtn').hidden){resetJoin();say('')}
}
$('multi').onclick=()=>lobby()
$('versus').onclick=()=>connect('versus')
$('coop').onclick=()=>connect('coop')
$('back').onclick=()=>{disposeRoom();screen('choices')}
$('sendPair').onclick=async()=>{
 const url=$('outLink').value
 try{
  if(navigator.share)await navigator.share({title:translate('Küchenduell'),url})
  else{await navigator.clipboard.writeText(url);say('Link kopiert.')}
 }catch(e){if(e.name!=='AbortError'){$('outLink').select();say('Bitte kopiere den markierten Link.')}}
}
$('menu').oncancel=e=>{e.preventDefault();if(!$('duel').hidden)$('back').click()}
window.addEventListener('hashchange',pairRoute)
pairRoute()
