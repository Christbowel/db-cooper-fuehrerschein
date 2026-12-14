import {translations} from './translations.js'
const locales=['fr','en','de']
const storageKey='db-language'
let current=0
let fragments
const keyOf=s=>s.trim().replace(/\s+/gu,' ')
export function setLanguage(code){
 current=Math.max(0,locales.indexOf(code))
 return locales[current]
}
export function tr(source){
 if(!current||!source||typeof source!=='string')return source
 const key=keyOf(source)
 if(!key)return source
 let target=translations.get(key)?.[current-1]
 if(!target){
  // Dynamic distances, keyboard prompts and street names share the original
  // French substrings. Match the longest first, with whole-word boundaries.
  if(!fragments){
   const parts=[...translations.keys()].sort((a,b)=>b.length-a.length)
    .map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))
   fragments=new RegExp('(^|[^\\p{L}])('+parts.join('|')+')(?!\\p{L})','gu')
  }
  target=key.replace(fragments,(_,before,fr)=>before+translations.get(fr)[current-1])
 }
 if(target===key)return source
 return source.slice(0,source.length-source.trimStart().length)+target+source.slice(source.trimEnd().length)
}

// Work on labels only. Do not touch attributes used by controls or scoring.
export function localize(root,remember){
 function update(node,attr,source){
  if(source==null||!source.trim())return
  const assign=s=>{if(attr)node.setAttribute(attr,s);else node.nodeValue=s}
  if(remember)remember.push(()=>assign(tr(source)))
  else if(current)assign(tr(source))
 }
 function visit(n){
  if(n.nodeType===3){update(n,null,n.nodeValue);return}
  if(n.nodeType!==1||n.tagName==='OPTION')return
  for(const name of ['aria-label','title','placeholder'])update(n,name,n.getAttribute(name))
  for(let child=n.firstChild;child;child=child.nextSibling)visit(child)
 }
 if(current||remember)visit(root)
}

export function languageFor(language){
 const code=String(language||'').toLowerCase().split(/[-_]/)[0]
 return locales.includes(code)?code:'de'
}
export function installLanguages(select,roots){
 const labels=[]
 for(const root of roots)localize(root,labels)
 function show(code){
  const lang=setLanguage(code)
  document.documentElement.lang=lang
  for(const option of select.options)option.selected=option.value===lang
  for(const apply of labels)apply()
 }
 let initial=languageFor(globalThis.navigator?.language)
 try{const saved=localStorage.getItem(storageKey);if(locales.includes(saved))initial=saved}catch{}
 show(initial)
 select.onchange=()=>{
  const code=select.value
  show(code)
  try{localStorage.setItem(storageKey,locales[current])}catch{}
 }
}
