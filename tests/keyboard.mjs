import assert from 'node:assert/strict'
import {keyOf,labelText,fromLanguage,identify} from '../docs/keyboard.js'
import {languageFor,installLanguages} from '../docs/language.js'
for(const [lang,pref,board,letters] of [
 ['de-DE','de','QWERTZ','wasdqy'],['de-AT','de','QWERTZ','wasdqy'],
 ['fr-FR','fr','AZERTY','zqsdaw'],['fr-CH','fr','QWERTZ','wasdqy'],
 ['en-GB','en','QWERTY','wasdqz'],['es-ES','de','QWERTY','wasdqz']
]){
 assert.equal(languageFor(lang),pref);assert.equal(fromLanguage(lang),board)
 const actions='zqsdaw',codes=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyZ']
 for(let j=0;j<codes.length;j++){
  const k=letters[j],code=codes[j]
  assert.equal(keyOf({code,key:k.toUpperCase()},board),actions[j])
  assert.equal(keyOf({code,key:'?'},board),actions[j])
  assert.equal(keyOf({code:'',key:k},board),actions[j])
  assert.equal(labelText(actions[j].toUpperCase(),board),k.toUpperCase())
 }
 assert.equal(identify('KeyZ',letters[5]),board)
 assert.equal(labelText('A 5 · Direction A 672',board),'A 5 · Direction A 672')
 assert.equal(labelText('A virtual driving school',board),'A virtual driving school')
 Object.defineProperty(globalThis,'navigator',{value:{language:lang},configurable:true})
 const option={value:'de',options:[]}
 global.document={documentElement:{}}
 const storage=new Map()
 global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 installLanguages(option,[])
 assert.equal(document.documentElement.lang,pref)
 option.value='fr';option.onchange();installLanguages(option,[])
 assert.equal(document.documentElement.lang,'fr')
}
assert.equal(labelText('Signal left with A and then turn with Q.','QWERTZ'),'Signal left with Q and then turn with A.')
assert.equal(labelText('Clignotant gauche (A)','QWERTY'),'Clignotant gauche (Q)')
assert.equal(labelText('Appuie sur Z et vérifie avec W.','QWERTZ'),'Appuie sur W et vérifie avec Y.')
assert.equal(keyOf({code:'Digit1',key:'&'}),'1')
assert.equal(keyOf({code:'Numpad2',key:'é'}),'2')
assert.equal(keyOf({code:'Semicolon',key:'m'}),'m')
assert.equal(keyOf({code:'KeyM',key:'m'}),'m')
assert.equal(keyOf({code:'ArrowLeft',key:'ArrowLeft'}),'arrowleft')
assert.equal(keyOf({code:'KeyY',key:'z'},'QWERTZ'),'')
console.log('PASS physical positions, help labels, fallback keys, six regional profiles and user preference')

assert.equal(labelText('Zündung einschalten · Wähle eine Straße','QWERTZ'),'Zündung einschalten · Wähle eine Straße')
