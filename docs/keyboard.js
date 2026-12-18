// Input codes identify physical positions. The single-character action ids are
// shared with V10's tutorial sequences and are never interpreted as a layout.
const byCode={
 KeyW:'z',KeyA:'q',KeyS:'s',KeyD:'d',KeyQ:'a',KeyZ:'w',KeyX:'x',KeyF:'f',
 KeyE:'e',KeyB:'b',KeyM:'m',Semicolon:'m',KeyN:'n',KeyR:'r',KeyG:'g',KeyU:'u',
 KeyC:'c',KeyH:'h',KeyL:'l',KeyK:'k',KeyV:'v',KeyP:'p',KeyT:'t',Space:' ',Escape:'escape',
 ArrowUp:'arrowup',ArrowDown:'arrowdown',ArrowLeft:'arrowleft',ArrowRight:'arrowright',
 ControlLeft:'control',ControlRight:'control',ShiftLeft:'shift',ShiftRight:'shift'
}
const layouts={AZERTY:{Z:'Z',Q:'Q',A:'A',W:'W'},QWERTZ:{Z:'W',Q:'A',A:'Q',W:'Y'},QWERTY:{Z:'W',Q:'A',A:'Q',W:'Z'}}
export function fromLanguage(language){
 if(/^fr[-_]CH\b/i.test(language))return 'QWERTZ'
 if(/^fr(?:$|[-_](FR|BE|LU)\b)/i.test(language))return 'AZERTY'
 if(/^(de|cs|sk|hu|sl|hr)\b/i.test(language))return 'QWERTZ'
 return 'QWERTY'
}
export function identify(code,key){
 return ({KeyWz:'AZERTY',KeyAq:'AZERTY',KeyQa:'AZERTY',KeyZw:'AZERTY',KeyZy:'QWERTZ',KeyYz:'QWERTZ',KeyZz:'QWERTY',KeyYy:'QWERTY'})[code+String(key).toLowerCase()]
}
export function keyOf(e,layout='AZERTY'){
 if(/^(Digit|Numpad)[0-6]$/.test(e.code))return e.code.slice(-1)
 if(e.code&&e.code!=='Unidentified')return byCode[e.code]||''
 // Older virtual keyboards may not send a code.
 const k=String(e.key||'').toLowerCase()
 if(!/^[a-z]$/.test(k))return k
 const id=Object.keys(layouts[layout]).find(x=>layouts[layout][x]===k.toUpperCase())
 if(id)return id.toLowerCase()
 return 'azwq'.includes(k)?'':k
}
export function labelText(text,layout){
 // Leave place names, German motorway designations (A 5) and articles intact.
 const caps=layouts[layout]
 return text.replace(/\b[QWZA]\b/g,(letter,i)=>{
  if(/[\p{L}\p{N}]/u.test((text[i-1]||'')+(text[i+1]||'')))return letter
  if(letter==='A'&&text.trim()!=='A'&&!/(\(|avec |mit |with |· )$/i.test(text.slice(0,i))&&!/^ \/ F/.test(text.slice(i+1)))return letter
  return caps[letter]
 })
}
export function setupKeyboard(select){
 const nav=globalThis.navigator||{}
 let detected=fromLanguage(nav.language||document.documentElement.lang),pref='auto'
 try{const p=localStorage.getItem('db-keys');if(Object.prototype.hasOwnProperty.call(layouts,p))pref=p}catch{}
 const layout=()=>pref==='auto'?detected:pref
 const textNodes=new WeakMap()
 function update(node,attr,source){
  if(!source||!/[QWZA]/.test(source))return
  const cache=textNodes.get(node)||{}
  const original=cache[attr]?.output===source?cache[attr].original:source
  const output=labelText(original,layout())
  if(attr)node.setAttribute(attr,output)
  else node.nodeValue=output
  cache[attr]={original,output};textNodes.set(node,cache)
 }
 function annotate(node){
  if(!node)return
  if(node.nodeType===3)return update(node,'',node.nodeValue)
  if(node.nodeType!==1||node.tagName==='svg'||node.tagName==='SVG')return
  for(const attr of ['aria-label','title'])update(node,attr,node.getAttribute(attr))
  for(let n=node.firstChild;n;n=n.nextSibling)annotate(n)
 }
 const $=id=>document.getElementById(id)
 function refresh(){
  for(const opt of select.options)opt.selected=opt.value===pref
  select.querySelector('option').textContent='Auto · '+detected
  const caps=layouts[layout()]
  for(const [id,k] of [['left',caps.Q],['right','D'],['gas',caps.Z],['brake','S']]){
   const b=$(id)
   b.querySelector('kbd').textContent=k
   const label=b.querySelector('b').textContent+' ('+k+')'
   b.setAttribute('aria-label',label);b.title=label
  }
  $('blinkL').title=$('blinkL').getAttribute('aria-label')+' ('+caps.A+')'
  annotate($('box'));annotate($('advice'))
 }
 function found(next){
  if(next&&next!==detected){detected=next;if(pref==='auto')refresh()}
 }
 select.onchange=()=>{
  pref=select.value
  try{localStorage.setItem('db-keys',pref)}catch{}
  refresh()
 }
 $('language').addEventListener('change',()=>queueMicrotask(refresh))
 refresh()
 async function inspect(){
  try{
   const map=await nav.keyboard?.getLayoutMap()
   if(map)found(identify('KeyZ',map.get('KeyZ'))||identify('KeyW',map.get('KeyW')))
  }catch{/* Character hints are optional, binding always uses physical codes. */}
 }
 inspect()
 nav.keyboard?.addEventListener?.('layoutchange',inspect)
 return {annotate,read(e){
  if(pref==='auto'&&e.code&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   found(identify(e.code,e.key)||((detected==='AZERTY'&&['KeyWw','KeyAa','KeyQq'].includes(e.code+String(e.key).toLowerCase()))?'QWERTY':null))
  }
  return keyOf(e,layout())
 },label:s=>labelText(s,layout())}
}
