// data-i keys stay stable when the German copy changes.
(() => {
const en = {
  "date194":"1.9.4 · 2 Jan 2027",
  "pairNote":"Privacy information for two-device Kitchen duel.",
  "date193": "1.9.3 · 1 Jan 2027",
  "guideNote": "Step-by-step installation instructions for phones, tablets and computers.",
  "runningApp": "You’re already using the arcade as an app.",
  "guideIntro": "Open this page in your preferred browser. Use the browser’s controls instead of the arcade’s Share button.",
  "guideandroidChrome": "Android · Chrome",
  "guideandroidChrome0": "Tap the three dots next to the address bar.",
  "guideandroidChrome1": "Choose “Install and create shortcut”. Some versions show “Add to Home screen” or “Install app”.",
  "guideandroidChrome2": "Choose “Install” and confirm. Open Ichthys from your app list.",
  "guidesamsung": "Android · Samsung Internet",
  "guidesamsung0": "Open the arcade in Samsung Internet. Tap the install icon next to the address.",
  "guidesamsung1": "If it’s missing, open the browser menu and select “Add page to”, then “Home screen”.",
  "guidesamsung2": "Confirm installation or addition to your home screen. Tap the new Ichthys icon.",
  "guidefirefox": "Android · Firefox",
  "guidefirefox0": "Tap the three-dot menu in Firefox.",
  "guidefirefox1": "Tap “Install” and confirm adding Ichthys to your home screen.",
  "guidesafari": "iPhone & iPad · Safari",
  "guidesafari0": "Tap “Share” in the Safari toolbar. Depending on your layout, you may find “Share” in the page menu.",
  "guidesafari1": "Scroll to “Add to Home Screen”. If it’s missing, use “Edit Actions” at the bottom to add it.",
  "guidesafari2": "Turn on “Open as Web App” if shown. Tap “Add”.",
  "guideiosChrome": "iPhone & iPad · Chrome",
  "guideiosChrome0": "Tap “Share” on the right of the Chrome address bar.",
  "guideiosChrome1": "Scroll down and tap “Add to Home Screen”.",
  "guideiosChrome2": "Enable “Open as Web App” if available and tap “Add”.",
  "guidedesktop": "Computer · Chrome",
  "guidedesktop0": "Click the install icon on the right of the address bar.",
  "guidedesktop1": "Alternatively, open the three-dot menu and select “Cast, save, and share”, then “Install page as app”.",
  "guidedesktop2": "Click “Install” to confirm.",
  "guideedge": "Computer · Microsoft Edge",
  "guideedge0": "Open the three-dot menu at the top right. Choose “More tools”, then “Apps”. Some versions list “Apps” directly in the menu.",
  "guideedge1": "Click “Install this site as an app” and confirm with “Install”.",
  "guidemac": "Mac · Safari",
  "guidemac0": "On macOS Sonoma or later, open the “File” menu in Safari and select “Add to Dock”.",
  "guidemac1": "Confirm the name with “Add”. Launch Ichthys from the Dock.",
  "missingOption": "Can’t find the install option?",
  "guideHelp": "Open ichthys-arcade.github.io in a regular browser tab outside messaging apps. Check whether Ichthys is already installed. If you can only create a shortcut, try Chrome on Android or Safari on iPhone and iPad.",
  "date192":"1.9.2 · 1 Jan 2027",
  "sharpHero":"The landscape now renders at a resolution suited to your display.",
  "date191":"1.9.1 · 1 Jan 2027",
  "cafeNote":"Küchenzauber now has 15 recipes and saves your Survival high score locally.",
  "date19":"1.9 · 1 Jan 2027",
  "kzNote":"Collect ingredients for eleven recipes and unlock animated stickers in Küchenzauber.",
  "kzData":"Küchenzauber runs on GitHub Pages. Stickers, badges, survival high score, language and sound settings stay on your device until you delete them under Info & settings or your browser clears them. Offline files remain until updated or removed by your browser. The optional Kitchen duel connects two devices directly over WebRTC without game or signaling servers. Invitation and reply links carry mode, seed and temporary connection details, potentially including local IP addresses, in the URL fragment. GitHub does not receive this fragment. Anyone receiving the link or scanning the code can read it. Share privately. Your chosen messaging service may retain links under its own policies. Open game tabs in the same browser may pass the reply locally. During the round, the devices exchange actions, lives, scores and any shared game state. The game does not persist connection details. Links may remain in browser or message history.",
  "date18":"1.8 · 1 Jan 2027",
  "starNote":"Sternpfad adds a digital scoreboard to your Dixit cards.",
  "starData":"Sternpfad runs on GitHub Pages. Names, pieces, scores and language stay on your device until you erase them in Help or your browser removes them. Offline files remain until you or the browser clear site data. Game data is never sent to other players or servers.",
  "date17": "1.7 · 30 Dec 2026",
  "shareNote": "Share the arcade directly from your device or copy the link.",
  "share": "Share",
  "shareTitle": "Share the arcade",
  "copyLink": "Copy link",
  "copySuccess": "Link copied!",
  "copyManual": "Use your device’s menu to copy the selected link.",
  "date166": "1.6.6 · 29 Dec 2026",
  "cardTitle": "Removed the arrow beside game titles.",
  "date165": "1.6.5 · 29 Dec 2026",
  "fourCover": "The Four in a Row card now shows a winning row of red discs.",
  "date164": "1.6.4 · 29 Dec 2026",
  "four": "Four in a Row is now playable in the Arcade.",
  "date163": "1.6.3 · 27 Dec 2026",
  "pines": "Two small pines stand in front of the column bases.",
  "date162": "1.6.2 · 27 Dec 2026",
  "terrace": "The columns stand on stone terraces built into the hillside.",
  "date161": "1.6.1 · 27 Dec 2026",
  "columns": "The columns on both sides of the landscape are now clear of the foreground trees.",
  "title": "Ichthys · Game Gallery",
  "install": "↓ Install",
  "gallery": "Game Gallery",
  "comingSoon": "First game coming soon",
  "empty": "All games by Eitoon will appear here.",
  "privacy": "Privacy",
  "legal": "Legal notice",
  "history": "Version history",
  "icons": "The gallery and privacy page now use the app icon in browser tabs.",
  "footer": "Privacy and legal information are now available in the footer.",
  "moved": "The gallery is now available at ichthys-arcade.github.io.",
  "list": "Separate game list and",
  "source": "source code on GitHub",
  "launch": "The gallery launches with direct links and its own app icon.",
  "close": "Close",
  "installTitle": "Install the app",
  "iphone": "On iPhone, open the gallery in Safari. Tap Share, then Add to Home Screen and Add.",
  "android": "On Android, use the install option in your browser menu.",
  "privacyTitle": "Privacy and legal notice · Ichthys Arcade",
  "updated": "Last updated 29 December 2026",
  "scope": "This notice covers the game gallery at ichthys-arcade.github.io. For the identity and contact details of the operator and data controller, see the",
  "cookies": "You can use the gallery without an account. It sets no cookies of its own and uses no ads, analytics or tracking services. There is no automated decision-making or profiling.",
  "visit": "When you open the gallery",
  "hosting": "GitHub Pages hosts this website. Your browser sends GitHub your IP address and the requested URL, among other technical details needed to deliver the site. GitHub logs IP addresses for security even if you have no GitHub account.",
  "interest": "The operator has a legitimate interest in providing a reliable service and preventing abuse (Article 6(1)(f) GDPR). The operator keeps no separate access logs. GitHub determines retention periods for security logs based on their purpose and legal obligations. The linked information does not specify a fixed retention period for Pages IP logs.",
  "transfer": "GitHub, Inc. may process data in the United States. For covered transfers from the EU, GitHub lists the EU-US Data Privacy Framework among its safeguards. For details on recipients, safeguards and retention, see the",
  "githubPrivacy": "GitHub Privacy Statement",
  "and": "and the",
  "pages": "GitHub Pages documentation",
  "device": "What stays on your device",
  "clear": "To clear this data, open your browser’s site data settings and delete the entry for ichthys-arcade.github.io. This may also delete saved games on the same domain. To remove progress for just one game, use its own delete option.",
  "games": "Games and external links",
  "links": "Four in a Row runs on GitHub Pages. It stores sound, difficulty and reaction preferences locally and caches game files for offline play until you clear site data or the browser removes them. Online play uses PeerJS for signaling and Google and Cloudflare STUN servers to establish a direct connection. These services and the other player may see your IP address. Keep invite links private. Local play does not require these connections. When you open an external link, your browser connects to the provider, whose privacy policy applies.",
  "email": "When you email me",
  "correspondence": "I use your email address, message and any details you provide to respond to you. My legal basis is a legitimate interest in answering enquiries (Article 6(1)(f) GDPR). The email providers involved process your message for delivery. Once your enquiry is resolved, I delete the correspondence unless legal obligations or specific legal claims require longer retention.",
  "rights": "Your rights",
  "requests": "Subject to the applicable legal requirements, you can request access, correction, erasure, restriction of processing and data portability.",
  "objection": "Where processing is based on legitimate interests, you may object at any time on grounds relating to your particular situation.",
  "contact": "Use the contact details in the legal notice.",
  "complaint": "You can lodge a complaint with a data protection supervisory authority such as the",
  "authority": "Austrian Data Protection Authority",
  "disclosure": "Legal notice and disclosure",
  "owner": "Media owner and data controller",
  "city": "Vienna, Austria",
  "purpose": "Ichthys Arcade is a private collection of original web games offered free of charge. The gallery introduces the games and links to them.",
  "back": "Back to privacy ↑",
  "preference": "Your language choice stays in this browser until you change it, select Automatic or clear site data. No translation service receives your choice.",
  "language": "German and English with automatic language detection and a saved preference.",
  "date10": "1.0 · 27 Dec 2026",
  "date11": "1.1 · 27 Dec 2026",
  "date12": "1.2 · 27 Dec 2026",
  "date13": "1.3 · 27 Dec 2026",
  "date14": "1.4 · 27 Dec 2026",
  "date15": "1.5 · 27 Dec 2026",
  "offline": "For offline use, a service worker stores the home page, game list, app configuration, translations and this notice in your browser. The browser updates these copies when you visit and may remove them when space is low. Otherwise they remain until replaced or deleted. The gallery itself does not store game progress.",
  "refresh": "Compact navigation, game cards with previews and more reliable offline access.",
  "date16": "1.6 · 27 Dec 2026"
}
const key = 'ichthys.gallery.language'
const nodes = Array.from(document.querySelectorAll('[data-i]'), node => [node,node.textContent,en[node.dataset.i] ?? node.textContent])
const picker = document.createElement('select')
picker.id = 'language'
picker.innerHTML = '<option value="auto">Auto</option><option value="de" lang="de">Deutsch</option><option value="en" lang="en">English</option>'
const label = document.createElement('label')
label.className = 'language'
label.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg>'
const code = document.createElement('span')
code.setAttribute('aria-hidden','true')
label.append(code)
label.append(picker)
document.querySelector('header').append(label)
function read() {
  try { return localStorage.getItem(key) } catch { return null }
}
function show(choice) {
  const auto = (navigator.languages || [navigator.language]).map(s=>s.split('-')[0].toLowerCase()).find(s=>s==='de'||s==='en') || 'en'
  picker.value = ['de','en'].includes(choice) ? choice : 'auto'
  const lang = picker.value==='auto' ? auto : picker.value
  document.documentElement.lang = lang
  for (const [node,de,english] of nodes) node.textContent = lang==='de' ? de : english
  code.textContent = lang.toUpperCase()
  picker.setAttribute('aria-label',lang==='de'?'Sprache':'Language')
  picker.options[0].textContent = (lang==='de'?'Automatisch':'Automatic')+' ('+auto.toUpperCase()+')'
}
picker.onchange = () => {
  const choice = picker.value
  try { if(choice==='auto') localStorage.removeItem(key); else localStorage.setItem(key,choice) } catch {}
  show(choice)
}
show(read())
addEventListener('pageshow',e=>{if(e.persisted)show(read())})
addEventListener('storage',e=>{if(!e.key||e.key===key)show(read())})
addEventListener('languagechange',()=>show(picker.value))
})()
