(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
// A native button handles taps, scrolling and keyboard activation. A unique
// image resource starts each SVG timeline at zero even with the offline cache.
function albumReplay(card,img,path){
 let source,revision=0
 const original=img.src
 card.onclick=async()=>{
  const current=++revision
  try{
   source??=fetch(path).then(response=>{
    if(!response.ok)throw Error('Sticker unavailable')
    return response.text()
   })
   const svg=await source
   if(current!==revision||!card.isConnected)return
   const content=reduce.matches?svg.replace('@media(prefers-reduced-motion:no-preference)','@media all'):svg
   const url=URL.createObjectURL(new Blob([content],{type:'image/svg+xml'}))
   const next=new Image()
   next.alt=''
   next.draggable=false
   next.onload=()=>{
    if(current===revision&&card.isConnected){img.replaceWith(next);img=next}
    URL.revokeObjectURL(url)
   }
   next.onerror=()=>URL.revokeObjectURL(url)
   next.src=url
  }catch{
   source=null
   if(current===revision&&card.isConnected)img.src=path+'?run='+Date.now()
  }
 }
 if(!reduce.matches&&original!==new URL(path,document.baseURI).href)img.src=path
}
function mount(img){
 if(!img)return
 const parent=img.parentElement
 parent.querySelector('canvas,.delivery')?.remove()
 img.onload=null
 const original=img.src
 const asset=({toast:'toast',applecake:'applecake',tiramisu:'tiramisu',hearts:'hearts',love:'love',perfect:'perfect',ten:'ten',sandwich:'peek',sacher:'sacher',zapiekanka:'zapiekanka',carbonara:'carbonara',pancake:'pancake',waffles:'waffles',fondue:'fondue',ragu:'ragu',pierogi:'dumplings',schlipfkrapfen:'tyrol',pizza:'delivery',chefs:'stir',halloween:'magic',socks:'laundry',agnes:'cookies',burger:'snack'})[original.split('/').pop().split('.')[0]]
 if(asset&&parent.matches('button.album-card')){
  albumReplay(parent,img,'assets/'+asset+'.svg')
  return
 }
 if(asset&&!reduce.matches){
 img.hidden=false;img.style.display=''
 const movie=new Image()
 movie.className='delivery'+(img.classList.contains('chef-sticker')?' chef-sticker':'');movie.alt=img.alt+translate(' – erneut abspielen')
 movie.tabIndex=0;movie.setAttribute('role','button')
 movie.style.display='none'
 img.after(movie)
 movie.onload=()=>{
 if(!movie.isConnected||img.src!==original)return
 movie.style.display='block';img.style.display='none'
 }
 movie.onerror=()=>{movie.remove();img.style.display=''}
 if(parent.closest('#prize')){movie.removeAttribute('role');movie.tabIndex=-1}
 const replay=()=>{movie.src='assets/'+asset+'.svg?run='+Date.now()}
 if(!parent.closest('#prize'))movie.onclick=replay
 movie.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();replay()}}
 replay();return
 }
 img.hidden=false;img.style.display=''

}
const reward=showReward,end=showEnd,book=openAlbum
showReward=()=>{reward();mount($('rewardImage'))}
showEnd=()=>{end();mount(document.querySelector('.end-art img'))}
openAlbum=(...args)=>{book(...args);document.querySelectorAll('.album-card img').forEach(mount)}
mount(document.querySelector('.chef-sticker'))
mount(document.querySelector('.hint img'))
})()
