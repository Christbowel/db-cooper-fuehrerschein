import {signBook,lightBook,families,examples,symbolIndex} from './symbols.js'
import {badge} from './diagrams.js'
import {shuffle} from './questions.js'
const words=['Apprendre les panneaux|Learn road signs|Verkehrszeichen lernen','Reconnaître les voyants|Learn dashboard lights|Kontrollleuchten lernen']
const lead=[
 'Commence par la forme. Un triangle pointe en haut avertit, un cercle rouge limite ou interdit et un disque bleu donne une instruction. Lis ensuite le dessin et la petite plaque du dessous.|Start with the shape. A triangle pointing up warns, a red ring restricts and a blue disc gives an instruction. Then read the picture and any plate below.|Zuerst die Form. Dreieck mit Spitze oben warnt, roter Kreis schränkt ein, blaue Scheibe gibt etwas vor. Dann Bild und Zusatzzeichen lesen.',
 'Observe la couleur puis le dessin. Au contact, certains témoins s’allument brièvement pour le contrôle. Si un témoin persiste en roulant, la notice de ta voiture fait foi.|Look at the colour and shape. A brief self-test when switching on is normal for some lights. If one stays on, follow the handbook for your vehicle.|Farbe und Symbol beachten. Manche Leuchten gehen beim Einschalten der Zündung kurz zum Test an. Bleibt eine an, gilt die Betriebsanleitung deines Fahrzeugs.'
]
const contrasts=[['205','206'],['283','286'],['250','267'],['306','307'],['208','308'],['274','275'],['274','274.1'],['301','306'],['254','237'],['133','350'],['330','331.1'],['103','222'],['brake','tyre'],['brake','parkBrake'],['high','low'],['frontFog','rearFog'],['oil','temp'],['abs','esp']]
export function visualGuide({state,save,t,locale,btn,shell,eyebrow,source,link,overview,lesson}){
 const passed=state.symbols??={}
 const books=[signBook,lightBook]
 const back=()=>btn('‹ '+t('Tous les modules|All modules|Alle Module'),overview,'back')
 const tally=list=>list.filter(c=>passed[c.key]).length+' / '+list.length
 const name=c=>c.lamp?t(families[c.group]):'Zeichen '+c.code
 const german=c=>c.title.split('|')[2]
 const icon=c=>'<span class="glyph" role="img" aria-label="'+name(c)+'">'+badge(c.key)+'</span>'
 const tools=c=>'<div class="visualLinks">'+source(c.ref)+' '+link('Google Images',examples(c))+(c.lamp?' '+link('VW · Golf 8','https://www.volkswagen.de/de/besitzer-und-service/ueber-ihr-auto/warn-und-kontrollleuchten/warn-und-kontrollleuchten-verbrennerfahrzeuge.html'):'')+'</div>'
 const sound=c=>typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined'?'':btn('▷ '+t('Écouter en allemand|Hear in German|Anhören'),()=>{
  speechSynthesis.cancel()
  const u=new SpeechSynthesisUtterance(german(c));u.lang='de-DE';u.rate=.84;speechSynthesis.speak(u)
 },'say')
 function entry(k){
  const list=books[k]
  return btn('<span class="guideCover">'+[k?'oil':'205',k?'abs':'306',k?'high':'215'].map(id=>icon(symbolIndex.get(id))).join('')+'</span><span>'+eyebrow(t('Débutant|Beginner|Einstieg')+' · '+tally(list))+'<strong>'+t(words[k])+' →</strong></span>',()=>catalog(k),'guideEntry')
 }
 function card(c){
  return '<div class="visualText">'+eyebrow(c.lamp?name(c):name(c)+' · '+t(families[c.group]))+'<h2>'+t(c.title)+'</h2>'+(locale()!=='de'?'<b lang="de">'+german(c)+'</b>':'')+sound(c)+'<p>'+t(c.hint)+'</p>'+tools(c)+'</div>'
 }
 function catalog(k,f=-1){
  const all=books[k],list=all.filter(c=>f===-1||f===-2&&!passed[c.key]||c.group===f)
  const pending=list.filter(c=>!passed[c.key])
  const pick=i=>study(k,f,list,i)
  const buttons=[[-1,t('Tous|All|Alle')],...[...new Set(all.map(c=>c.group))].map(i=>[i,t(families[i])]),[-2,t('À apprendre|To learn|Offen')]]
  shell(back()+'<section class="libraryTop">'+eyebrow('Learn die Theorie · '+tally(all))+'<h1>'+t(words[k])+'</h1><p>'+t(lead[k])+'</p>'+
    '<div class="eduBtns">'+buttons.map(([g,label])=>btn(label,()=>catalog(k,g),f===g?'active':'','aria-pressed="'+(f===g)+'"')).join('')+'</div>'+
    '<div class="eduBtns">'+(list.length?btn(t('Étudier les fiches|Read cards|Karten lernen')+' →',()=>pick(Math.max(0,list.indexOf(pending[0]))),'primary cardsStart')+btn(t('Quiz visuel|Picture quiz|Bilderquiz')+' · '+Math.min(10,list.length),()=>round(k,f,shuffle(list).slice(0,10)),'visualTest'):eyebrow(t('Tout est acquis !|All learned!|Alles gelernt!')))+btn(t('Exercices du module|Module exercises|Modulaufgaben'),()=>lesson(k?14:2))+'</div></section>'+
    '<label class="catalogSearch">'+t('Rechercher|Search|Suchen')+' <input id="symbolQuery" type="search" autocomplete="off" placeholder="'+(k?'ABS, Öl, ...':'205, Vorfahrt, ...')+'"></label><div class="symbolGrid">'+list.map((c,i)=>btn(icon(c)+'<span>'+eyebrow((passed[c.key]?'✓ ':'')+name(c))+'<b>'+t(c.title)+'</b>'+(locale()==='de'?'':'<small lang="de">'+german(c)+'</small>')+'</span>',()=>pick(i),'symbolCard')).join('')+'</div><p id="noHits" hidden>'+t('Aucun résultat dans cette famille.|No results in this group.|Keine Treffer in dieser Gruppe.')+'</p>')
  const query=document.getElementById('symbolQuery')
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
  query.oninput=()=>{
   let n=0
   document.querySelectorAll('.symbolCard').forEach((el,i)=>{
    const c=list[i],ok=norm(c.title+' '+c.code+' '+c.hint).includes(norm(query.value))
    el.hidden=!ok;if(ok)n++
   })
   document.getElementById('noHits').hidden=n!==0
  }
 }
 function study(k,f,list,i){
  const c=list[i],other=contrasts.find(pair=>pair.includes(c.key))?.find(s=>s!==c.key)
  const peer=symbolIndex.get(other)
  shell(btn('‹ '+t(words[k]),()=>catalog(k,f),'back')+'<div class="sheet">'+eyebrow((i+1)+' / '+list.length)+'<article class="symbolHero">'+icon(c)+card(c)+'</article>'+
    '<div class="eduBtns">'+btn('‹ '+t('Précédent|Previous|Zurück'),()=>study(k,f,list,i-1),'',!i?'disabled':'')+
    (i+1<list.length?btn(t('Suivant|Next|Weiter')+' →',()=>study(k,f,list,i+1),'primary cardsNext'):'')+
    btn(t('Quiz visuel|Picture quiz|Bilderquiz'),()=>round(k,f,[c,...shuffle(list.filter(d=>d!==c)).slice(0,9)]),'visualTest')+'</div>'+
    (peer?'<aside class="compare">'+icon(peer)+'<div>'+eyebrow(t('À distinguer|Compare|Zum Vergleich'))+'<strong>'+t(peer.title)+'</strong><p>'+t(peer.hint)+'</p></div></aside>':'')+'</div>')
 }
 function round(k,f,list,i=0,mistakes=[],selected=null,answers=null){
  if(i===list.length){
   shell(back()+'<div class="sheet">'+eyebrow(t(words[k]))+'<h1>'+(i-mistakes.length)+' / '+i+'</h1><div class="eduBtns">'+
    (mistakes.length?btn(t('Revoir mes erreurs|Retry missed cards|Fehler wiederholen'),()=>round(k,f,shuffle(mistakes)),'primary'):btn(t('Série suivante|Next set|Nächste Runde'),()=>catalog(k,-2),'primary'))+
    btn(t(words[k]),()=>catalog(k,f))+'</div>'+mistakes.map(c=>'<div class="compare">'+icon(c)+card(c)+'</div>').join('')+'</div>');return
  }
  const c=list[i],choices=books[k].filter(q=>q!==c)
  const p=contrasts.find(v=>v.includes(c.key))?.find(v=>v!==c.key)
  const similar=shuffle(choices.filter(q=>q.group===c.group&&q.key!==p))
  const picks=answers||shuffle([c,...[...new Set([symbolIndex.get(p),...similar,...shuffle(choices)].filter(Boolean))].slice(0,2)])
  const locked=!!selected
  const choose=q=>{
   if(locked)return
   passed[c.key]=q===c
   save()
   round(k,f,list,i,q===c?mistakes:[...mistakes,c],q,picks)
  }
  shell(btn('‹ '+t(words[k]),()=>catalog(k,f),'back')+'<div class="sheet">'+eyebrow(t('Quiz visuel|Picture quiz|Bilderquiz')+' · '+(i+1)+' / '+list.length)+
   '<article class="symbolHero">'+icon(c)+'<div><h2>'+t('Que signifie ce symbole ?|What does this symbol mean?|Was bedeutet dieses Zeichen?')+'</h2><div class="options">'+
   picks.map(q=>btn((locked&&q===c?'✓ ':locked&&q===selected?'× ':'')+t(q.title),()=>choose(q),'answer visualPick'+(locked?(q===c?' right':q===selected?' wrong':''):''),locked?'disabled':'')).join('')+'</div>'+
   (locked?'<p role="status">'+t(c.hint)+'</p>'+btn(t('Suite|Next|Weiter')+' →',()=>round(k,f,list,i+1,mistakes),'primary visualNext'):'')+'</div></article></div>')
 }
 return {entry,tools}
}
