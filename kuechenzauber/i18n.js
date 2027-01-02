const words=language==='pl'?polishWords:language==='en'?englishWords:null
function translate(key){
 return words && Object.hasOwn(words,key)?words[key]:key
}

if(words){
 document.title=translate(document.title)
 const description=document.querySelector('meta[name="description"]')
 if(description)description.content=translate(description.content)
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
  const node=walker.currentNode,key=node.data.trim()
  if(Object.hasOwn(words,key))node.data=node.data.replace(key,words[key])
 }
 for(const element of document.querySelectorAll('[alt],[aria-label],[placeholder]')){
  for(const name of ['alt','aria-label','placeholder']){
   const key=element.getAttribute(name)
   if(key && Object.hasOwn(words,key))element.setAttribute(name,words[key])
  }
 }
}

const polishRules=language==='pl'?new Intl.PluralRules('pl'):null
const polishForms={
 ' Zutaten':{one:'składnik',few:'składniki',many:'składników'},
 ' Gerichte · ':{one:'danie',few:'dania',many:'dań'},
 ' Socken':{one:'skarpetka',few:'skarpetki',many:'skarpetek'}
}
function counted(n,key){
 if(!polishRules)return n+translate(key)
 const noun=polishForms[key][polishRules.select(n)]
 return n+' '+noun+(key.endsWith(' · ')?' · ':'')
}
