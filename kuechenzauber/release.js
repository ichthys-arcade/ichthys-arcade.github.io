const savedLanguage=()=>{try{return localStorage.getItem('kuechenzauber.lang')}catch{}}
const langChoice=new URLSearchParams(location.search).get('lang')||savedLanguage()||'auto'
const useEnglish=(langChoice==='auto'?(navigator.languages.map(x=>x.split('-')[0]).find(x=>['de','en'].includes(x))||'en'):langChoice)!=='de'
document.documentElement.lang=useEnglish?'en':'de'
document.getElementById('language').value=langChoice
document.getElementById('language').onchange=e=>{
 const choice=e.target.value,u=new URL(location.href)
 u.searchParams.delete('lang')
 try{if(choice==='auto')localStorage.removeItem('kuechenzauber.lang');else localStorage.setItem('kuechenzauber.lang',choice)}
 catch{u.searchParams.set('lang',choice)}
 if(u.href===location.href)location.reload();else location.replace(u)
}
document.getElementById('erase').onclick=()=>{
 if(!confirm(useEnglish?'Delete stickers, badges, survival record and settings for Küchenzauber on this device?':'Sticker, Abzeichen, Überlebensrekord und Einstellungen für Küchenzauber auf diesem Gerät löschen?'))return
 try{for(const key of ['lang','audio','survivalBest','perfect','ten','love','hearts','album.v1'])localStorage.removeItem('kuechenzauber.'+key)}catch{}
 if(location.search||location.hash)location.replace(location.pathname);else location.reload()
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

// Keep both taps and their click handlers. Only cancel the browser's double-click action.
document.addEventListener('dblclick', event => {
 if (!event.target.closest('input, textarea, select, [contenteditable]')) event.preventDefault()
}, {passive:false})
