import {visualGuide} from './guide.js'
import {vehicleIntro} from './intro.js'
import {symbolIndex} from './symbols.js'
import {notes} from './notes.js'
import {outline,covered,percentage,framework} from './curriculum.js'
import {furtherSources} from './sources.js'
import {discussions} from './discussion.js'
import {program,bank,byID,correct,expected,score,record,mastered,due,shuffle,exam} from './questions.js'
import {diagram,badge} from './diagrams.js'
import {campus} from './campus.js'
import {classroom} from './classroom.js'
const law='https://www.gesetze-im-internet.de/',adac='https://www.adac.de/'
const references={...furtherSources,
 B:['FeV § 6',law+'fev_2010/__6.html'],T:['StVZO § 36',law+'stvzo_2012/__36.html'],C:['StVG § 24c',law+'stvg/__24c.html'],R:['BABRiGeschwV § 1',law+'babrigeschwv_1978/__1.html'],
 L:['ADAC · Kontrollleuchten',adac+'rund-ums-fahrzeug/ausstattung-technik-zubehoer/ausstattung/kontrollleuchten-auto/'],
 D:['ADAC · Anhalteweg',adac+'verkehr/rund-um-den-fuehrerschein/erwerb/anhalteweg-berechnen/'],
 O:['ADAC · Kraftstoff',adac+'verkehr/tanken-kraftstoff-antrieb/tipps-zum-tanken/sprit-sparen-tipps/'],
 F:['ADAC · Müdigkeit',adac+'gesundheit/gesund-unterwegs/strasse/muedigkeit-sekundenschlaf-auto/'],
 E:['BBK · 112','https://www.bbk.bund.de/DE/Service/LeichteSprache/LS-Ratgeber/Gesundheit-Krisen/Erste-Hilfe-Notruf/erste-hilfe-notruf_node.html']
}
const locale=()=>document.documentElement.lang
const t=s=>s.split('|')[({fr:0,en:1,de:2})[locale()]]||s.split('|')[0]
const two=n=>String(n).padStart(2,'0')
const link=(text,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+' ↗</a>'
function source(r){
 if(r==='M')return 'D.B. Cooper · '+t('Boîte manuelle|Manual gearbox|Schaltgetriebe')
 const appendix=r.startsWith('A')
 return link(...(references[r]||['StVO '+(appendix?'Anlage '+r[1]:'§ '+r),law+'stvo_2013/'+(appendix?'anlage_'+r[1]:'__'+r)+'.html']))
}
const insight=(m,c)=>{const n=notes[m.id+'.'+(c.i+1)];return n?'<div class="further">'+t(n)+'</div>':''}
const meter=(n,d)=>'<div class="track"><div style="width:'+n/d*100+'%"></div></div>'
const title=s=>'<h2>'+s+'</h2>'
const eyebrow=s=>'<div class="cap">'+s+'</div>'
const msg=s=>'<p>'+t(s)+'</p>'
const sectionNames=()=>['Learn die Theorie','Theorieprüfung',t('Ma progression|My progress|Mein Fortschritt'),t('Parcours|Paths|Lernpfade')]
function demo(){
 const text=t('Essayer la démo officielle|Try the official demo|Offizielle Demo starten')
 return link(text+' · TÜV / DEKRA','https://fahrerlaubnis.tuev-dekra.de/demos/'+({fr:'F',en:'GB',de:'D'})[locale()]+'/B/')
}
function resources(){
 return '<details class="refs"><summary>'+t('Exemples officiels, lois et PDF|Official examples, law and PDFs|Offizielle Beispiele, Recht und PDFs')+'</summary>'+
 msg('Ces ressources s’ouvrent en ligne. Les extraits de manuels peuvent dater. Vérifie les règles en vigueur et complète avec ton auto-école.|Online resources. Book excerpts may be dated. Check current law and study with your driving school.|Online-Quellen. Leseproben können veraltet sein. Aktuelle Regeln prüfen und mit der Fahrschule lernen.')+
 [link('TÜV / DEKRA · '+t('Examen de démonstration|Demo exam|Beispielprüfung'),'https://fahrerlaubnis.tuev-dekra.de/demos/'+({fr:'F',en:'GB',de:'D'})[locale()]+'/B/'),
 link('FeV · Anlage 7',law+'fev_2010/anlage_7.html'),link('StVO · PDF',law+'stvo_2013/StVO.pdf'),
 link('ADAC · Verkehrszeichen · PDF','https://assets.adac.de/image/upload/v1741011782/ADAC-eV/KOR/Text/PDF/verkehrszeichen-adac-bro_gf82m1.pdf'),
 link('DEGENER · Workbook · PDF','https://www.degener.de/fileadmin/medien/Produkte/Leseproben/11137-leseprobe-degener-workbook-360.pdf#page=16'),
 link('Markt + Technik · Klasse B · 2022 · PDF','https://static.mut.de/media/catalog/product/file/2211-LP_Fuehrerscheinboegen_Klasse-B-2.pdf')].join('')+'</details>'
}
const disclosure=()=>msg('215 cas de base, déclinés en 1 500 exercices avec calculs et combinaisons. Contenu pédagogique indépendant du catalogue officiel. Les illustrations sont schématiques.|215 base cases expanded into 1,500 exercises using calculations and combinations. Independent practice material outside the official catalogue. Illustrations are schematic.|215 Grundfälle mit Berechnungen und Kombinationen ergeben 1.500 Übungen. Eigenes Lernmaterial außerhalb des amtlichen Katalogs. Abbildungen sind schematisch.')
export function mountTheory({drive,driving}){
 const $=id=>document.getElementById(id),el=$('academy'),key='db-theory-v11'
 let memory=false,state={},actions=[],section=0,quiz
 try{state=JSON.parse(localStorage.getItem(key))||{}}catch{memory=true}
 const log=(state.log||={}),history=(state.history||=[]),earned=new Set(state.passed||[])
 const complete=m=>earned.has(m.id)||mastered(m,log)
 const errors=()=>bank.filter(q=>log[q.id]?.ok===false)
 const learned=items=>items.filter(q=>log[q.id]?.ok).length
 const count=()=>program.filter(complete).length
 const course=classroom({t,locale,btn,shell,eyebrow,title,msg,meter,two,badge,legacy:()=>overview(),intro:()=>intro.entry()})
 const refresh=()=>{
  $('learnCount').textContent=course.validated()+' / 14'
  $('count').textContent=driving.solo.size+' / 20'
 }
 function save(){
  for(const m of program)if(mastered(m,log))earned.add(m.id)
  state.passed=[...earned]
  try{localStorage.setItem(key,JSON.stringify(state))}catch{memory=true}refresh()}
 refresh()
 $('language').addEventListener('change',()=>queueMicrotask(refresh))
 function btn(label,on,style='',attrs=''){
  return '<button class="'+style+'" data-act="'+(actions.push(on)-1)+'" '+attrs+'>'+label+'</button>'
 }
 const route=[()=>course.home(),()=>course.exam(),progress,()=>rooms.home()]
 function shell(html,area=0,scroll=true){
  section=area
  const top='<div class="eduTop"><div class="eduRow">'+btn('‹ '+t('Accueil|Home|Start'),'close','back')+'<nav>'+[0,3,1,2].map(i=>btn(sectionNames()[i],route[i],section===i?'current':'')).join('')+'</nav><span class="eduBrand">D.B. <em>COOPER</em></span></div></div>'
  el.innerHTML=top+'<div class="eduPage">'+(memory?msg('Sauvegarde locale indisponible. Garde cette page ouverte.|Local save unavailable. Keep this page open.|Speichern nicht möglich. Seite geöffnet lassen.'):'')+html+'</div>'
  const listeners=actions;actions=[]
  el.onclick=e=>{
   const b=e.target.closest('button[data-act]')
   if(!b||b.disabled)return
   const cb=listeners[b.dataset.act]
   if(cb==='close')el.close()
   else cb(b)
  }
  if(!el.open)el.showModal()
  if(scroll)el.scrollTop=0
  el.querySelector('.eduPage').setAttribute('tabindex','-1')
  el.querySelector('.eduPage').focus({preventScroll:true})
 }
 const rooms=campus({t,locale,btn,shell,eyebrow,link,title,msg:s=>msg(s),meter})
 const guide=visualGuide({state,save,t,locale,btn,shell,eyebrow,source,link,overview,lesson:n=>lesson(program[n-1])})
 const intro=vehicleIntro({state,save,t,btn,shell,eyebrow,overview:()=>course.home(),locale})
 function context(c,m){
  const symbol=symbolIndex.get(c.scene)
  if(!symbol||!(m.id===2||m.id===14))return ''
  return '<div class="explainSymbol"><b>'+t(symbol.title)+'</b> · '+t(symbol.hint)+guide.tools(symbol)+'</div>'
 }
 const coreCount=m=>learned(m.core)
 const resume=()=>program.find(m=>m.id===state.last&&!complete(m))||program.find(m=>!complete(m))||program[0]
 const card=m=>btn('<div class="miniArt">'+diagram(m.scene)+'</div><div class="unitBody">'+eyebrow((complete(m)?'✓ ':'')+two(m.id)+' / 28')+'<strong>'+t(m.title)+'</strong>'+meter(coreCount(m),m.core.length)+'<div class="eduMeta"><span>'+coreCount(m)+' / '+m.core.length+' '+t('acquis|passed|gelöst')+'</span><span>'+m.items.length+' '+t('exercices|exercises|Übungen')+'</span></div></div>',()=>lesson(m),'unit')
 function overview(){
  const m=resume(),reps=due(log)
  shell('<div class="studyHero"><div>'+eyebrow(t('Permis B  /  Allemagne|Class B  /  Germany|Klasse B  /  Deutschland'))+'<h1>Learn die <em>Theorie</em></h1>'+
   msg('Lis le cours, prends une décision et explique-la à voix haute avant de vérifier. Reviens ensuite sur les cas difficiles.|Read the lesson, decide and explain your choice aloud before checking. Revisit difficult cases later.|Lies die Lektion, entscheide und begründe laut vor der Kontrolle. Wiederhole später schwierige Fälle.')+
   '<div class="eduBtns">'+btn((state.last?t('Reprendre|Continue|Weiter'):t('Commencer|Start|Starten'))+' · '+two(m.id)+' →',()=>lesson(m),'primary')+
   (reps.length?btn(t('À revoir|Due|Fällig')+' · '+reps.length,()=>start(reps.slice(0,10))):btn(t('10 questions mixtes|10 mixed questions|10 gemischte Fragen'),()=>start(shuffle(bank).slice(0,10))))+btn(planName()+' ↗',()=>plan(),'openScope')+'</div></div>'+
   '<div class="eduStat">'+eyebrow(t('Modules|Modules|Module'))+'<strong>'+count()+' <small>/ 28</small></strong>'+meter(count(),program.length)+'<p>'+learned(bank)+' / 1 500 '+t('exercices réussis|exercises passed|Übungen gelöst')+'</p></div></div>'+
   banner()+'<div class="beginners">'+guide.entry(0)+guide.entry(1)+'</div><div class="catalogue">'+program.map(card).join('')+'</div><div class="footnote">'+disclosure()+resources()+'</div>')
 }
  function banner(){
  const z=rooms.stats()
  return btn('<span class="bannerText">'+eyebrow(t('Parcours guidés|Guided paths|Lernpfade')+' · '+z.rooms+' / '+z.total+' rooms')+'<strong>'+t('Rooms, tâches à réponse libre et études de cas|Rooms, typed-answer tasks and case studies|Rooms, Aufgaben mit freier Antwort und Fallstudien')+'</strong><small>'+z.xp+' XP · '+z.rank+' · '+z.streak+' '+t('jours d’affilée|day streak|Tage in Folge')+'</small></span><span class="bannerGo">'+t('Ouvrir|Open|Öffnen')+' →</span>',()=>rooms.home(),'campusBanner')
 }
 const planName=()=>t('Programme du permis B|Class B syllabus|Lehrplan Klasse B')
 function plan(filter='all'){
  const selection=outline.filter(r=>filter==='all'||(filter==='b'?r.group.startsWith('B'):filter==='g'? !r.group.startsWith('B'):r.gap))
  const chapters=[...new Set(selection.map(r=>r.group))]
  const names=['Forme et aptitude|Fitness to drive|Persönliche Voraussetzungen','Facteurs humains|Human factors|Faktor Mensch','Cadre légal|Legal framework|Rechtsgrundlagen','Réseau et risques|Roads and hazards|Verkehrssystem','Priorités|Priority|Vorfahrt','Signalisation|Signs and rail|Verkehrszeichen','Autres usagers|Other road users|Andere Verkehrsteilnehmer','Vitesse et distance|Speed and distance|Tempo und Abstand','Manœuvres|Manoeuvres|Fahrmanöver','Stationnement et panne|Parking and breakdowns|Parken und Panne','Situations particulières|Special situations|Besondere Situationen','Formation continue|Continuing education|Weiterbildung','Technique et transport|Vehicles and loads|Technik und Transport','Voiture et attelage|Cars and trailers|Pkw und Anhänger']
  function row(r){
   const mods=[...new Set(r.items.map(q=>q.module))]
   return '<div class="scopeRow"><div class="scopeText">'+eyebrow(r.code+'  ·  '+(r.gap?t('Partiel|Partial|Teilweise'):t('Traité|Covered|Behandelt')))+'<b>'+t(r.topic)+'</b>'+(r.gap?msg(r.gap):'')+'<div class="caseLinks">'+mods.map(id=>btn(two(id)+' · '+t(program[id-1].title),()=>lesson(program[id-1]),'caseLink')).join('')+'</div>'+
    btn(t('Pratiquer|Practise|Üben')+'  ·  '+learned(r.items)+' / '+r.items.length,()=>start(r.items,null,'syllabus',{filter}),'trainScope')+'</div>'
  }
  shell(btn('‹ Learn die Theorie',overview,'back')+'<div class="studyHero audit"><div>'+eyebrow('FahrschAusbO · Anlage 1 + 2.2')+'<h1>'+planName()+'</h1>'+
   msg('Chaque sous-rubrique lettrée compte une fois. Le thème 5, sans lettres, compte pour une unité. Une rubrique traitée comporte un contenu expliqué et au moins un exercice corrigé ciblé. Les rubriques partielles restent hors du total atteint.|Each lettered subsection counts once, plus one unit for unlettered topic 5. Coverage requires an explanation and a targeted, graded exercise. Partial topics earn no credit.|Jeder Buchstabenabschnitt zählt einmal, Thema 5 ohne Buchstaben als eine Einheit. Behandelt bedeutet Erklärung und mindestens eine passende Aufgabe mit Korrektur. Teilweise behandelte Themen zählen nicht als erfüllt.')+
   '<div class="eduBtns">'+link('Anlage 1',framework[0])+link('Anlage 2.2',framework[1])+'</div></div>'+
   '<div class="eduStat">'+eyebrow(t('Estimation interne|Internal estimate|Eigene Schätzung'))+'<strong>'+percentage.replace(".",locale()==="en"?".":",")+' %</strong>'+meter(covered.length,outline.length)+
   '<p>'+covered.length+' / '+outline.length+' '+t('rubriques traitées|topics covered|Themen behandelt')+'</p></div></div>'+
   msg('Ce taux décrit les sujets abordés. Il ne mesure ni ton niveau, ni la part des questions officielles, ni tes chances de réussite.|This measures topics addressed. It does not measure your ability, share of official questions or chance of passing.|Die Quote beschreibt behandelte Themen. Sie misst weder Lernstand noch Anteil amtlicher Prüfungsfragen oder Bestehenschancen.')+
   '<div class="eduBtns filters">'+[['all','Tout|All|Alle'],['g','Tronc commun|General|Grundstoff'],['b','Spécifique B|Class B|Klasse B'],['partial','À compléter|Partial|Teilweise']].map(([key,name])=>btn(t(name),()=>plan(key),key===filter?'primary':'','aria-pressed="'+(key===filter)+'"')).join('')+'</div>'+
   chapters.map(group=>{
    const rows=selection.filter(r=>r.group===group)
    return '<details class="scope" '+(filter==='partial'||group===chapters[0]?'open':'')+'><summary><span>'+group+' · '+t(names[group.startsWith('B')?11+Number(group.slice(1)):Number(group)-1])+'</span><small>'+rows.filter(r=>!r.gap).length+' / '+rows.length+'</small></summary>'+rows.map(row).join('')+'</details>'
   }).join('')+'<div class="footnote">'+disclosure()+resources()+'</div>')
 }

 function goDrive(m){el.close();drive(m.lesson)}
 function drill(m){
  const next=shuffle(m.items.filter(q=>!m.core.includes(q)&&!log[q.id]?.ok))
  start((next.length?next:shuffle(m.items)).slice(0,10),m,'drill')
 }
 function decision(m){
  const [i,question,why]=discussions[m.id-1],c=m.cases[i]
  function decide(ok){
   const outcome=el.querySelector('.outcome')
   outcome.innerHTML=eyebrow(ok?t('✓ Bonne décision|✓ Good decision|✓ Gute Entscheidung'):t('À retenir|Remember|Merke'))+'<strong>'+t(c.yes)+'</strong>'+msg(why)+source(c.ref)
   for(const b of el.querySelectorAll('.decision button')){
    b.disabled=true;b.classList.add(b.dataset.valid==='1'?'right':'wrong')
   }
   outcome.scrollIntoView({block:'nearest'})
  }
  return '<article class="decision">'+diagram(c.scene)+'<div>'+eyebrow(t('Étude de cas|Case study|Fallbeispiel'))+
   '<h3>'+t(question)+'</h3>'+msg('Explique ton choix avant de répondre.|Explain your choice before answering.|Begründe zuerst deine Entscheidung.')+
   '<div class="options">'+shuffle([false,true]).map(ok=>btn(t(ok?c.yes:c.no),()=>decide(ok),'answer','data-valid="'+Number(ok)+'"')).join('')+'</div><div class="outcome" aria-live="polite"></div></div></article>'
 }
 function lesson(m){
  state.last=m.id;save()
  const missing=m.core.filter(q=>!log[q.id]?.ok),done=!missing.length
  const challenge=()=>start(done?m.core:missing,m,'core')
  shell('<div class="eduBtns">'+btn('‹ '+t('Tous les modules|All modules|Alle Module'),overview,'back')+eyebrow(two(m.id)+' / 28')+'</div>'+
   '<div class="reader"><div><h1>'+t(m.title)+'</h1>'+msg(m.intro)+'</div><aside class="goal">'+eyebrow(t('Objectif du module|Module goal|Modulziel'))+'<b>'+coreCount(m)+' / '+m.core.length+' '+t('acquis|passed|gelöst')+'</b>'+meter(coreCount(m),m.core.length)+msg('Réussis chaque cas et les questions de synthèse pour valider le module.|Pass each case and the review questions to complete the module.|Löse jeden Fall und die Vertiefungsfragen für den Modulabschluss.')+btn(done?t('Refaire le test|Repeat test|Test wiederholen'):t('Tester ma compréhension|Check understanding|Verständnis testen')+' →',challenge,'primary')+'</aside></div>'+
   (m.id===2||m.id===14?'<div class="beginners single">'+guide.entry(m.id===14?1:0)+'</div>':'')+decision(m)+title(t('Situations à retenir|Key situations|Wichtige Situationen'))+'<div class="concepts">'+m.cases.map((c,i)=>'<article class="concept">'+diagram(c.scene)+'<div>'+eyebrow((log[m.items[i].id]?.ok?'✓ ':'')+two(i+1)+(m.id===2?' · Zeichen '+c.cue:''))+(m.id===2?'':'<strong>'+t(c.cue)+'</strong>')+'<p>'+t(c.yes)+'</p>'+(locale()!=='de'?'<small lang="de">'+c.yes.split('|')[2]+'</small>':'')+(context(c,m)||source(c.ref))+insight(m,c)+'</div></article>').join('')+'</div>'+
   '<div class="finish">'+title(done?t('Module acquis|Module complete|Modul geschafft'):t('À toi de décider|Your turn|Du entscheidest'))+'<div class="eduBtns">'+btn(t('Test du module|Module test|Modultest')+' · '+(missing.length||m.core.length),challenge,'primary')+
   btn(m.items.length===m.core.length?t('Série mélangée|Shuffled set|Gemischte Runde')+ ' · '+learned(m.items)+' / '+m.items.length:t('Exercices supplémentaires|Extra practice|Weiter üben')+' · '+learned(m.items)+' / '+m.items.length,()=>drill(m))+btn(t('Conduite|Driving lesson|Fahrstunde')+' '+two(m.lesson)+' ↗',()=>goDrive(m))+'</div></div>')
 }
 const stat=(n,label)=>'<div class="tile"><b>'+n+'</b>'+t(label)+'</div>'
 function progress(){
  const err=errors(),reps=due(log)
  shell(eyebrow('D.B. COOPER / B')+'<h1>'+sectionNames()[2]+'</h1>'+course.stats()+title(t('Cas pratiques et conduite|Practice cases and driving|Praxisfälle und Fahren'))+'<div class="tiles">'+
   stat(count()+' / 28','Modules validés|Modules complete|Module geschafft')+stat(learned(bank)+' / 1 500','Exercices réussis|Exercises passed|Übungen gelöst')+stat(driving.guided.size+' / 20','Conduites assistées|Guided drives|Geführte Fahrten')+stat(driving.solo.size+' / 20','Épreuves autonomes|Solo passes|Alleinfahrten bestanden')+stat(rooms.stats().rooms+' / '+rooms.stats().total,'Rooms terminées|Rooms complete|Rooms abgeschlossen')+stat(rooms.stats().xp+' XP',rooms.stats().rank+'|'+rooms.stats().rank+'|'+rooms.stats().rank)+'</div>'+
   title(t('Carnet de révision|Review notebook|Wiederholung'))+msg('Revois tes erreurs après 10 minutes. Une réponse incertaine revient le lendemain. Les réussites s’espacent sur 1, 3, 7, 14 puis 30 jours.|Review mistakes after 10 minutes. Uncertain answers return tomorrow. Correct answers recur after 1, 3, 7, 14 then 30 days.|Fehler nach 10 Minuten wiederholen, unsichere Antworten am nächsten Tag. Richtige Antworten nach 1, 3, 7, 14 und 30 Tagen.')+
   '<div class="eduBtns">'+btn(t('Mes erreurs|My mistakes|Meine Fehler')+' · '+err.length,()=>start(err.slice(0,10)),'primary',err.length?'':'disabled')+
   btn(t('À revoir|Due now|Jetzt fällig')+' · '+reps.length,()=>start(reps.slice(0,10)),'',reps.length?'':'disabled')+btn(t('Reprendre le cours|Continue learning|Weiterlernen'),()=>lesson(resume()))+'</div>'+
   title(t('Examens blancs|Mock exams|Probeprüfungen'))+(history.length?history.map(h=>'<div class="hist"><span>'+new Date(h.at).toLocaleDateString(locale())+'</span><b class="'+(h.pass?'positive':'negative')+'">'+verdict(h.pass)+'</b><span>'+h.points+' '+t('points de faute|penalty points|Fehlerpunkte')+'</span></div>').join(''):msg('Aucun examen terminé.|No completed exams.|Noch keine Prüfung abgelegt.'))+
   '<div class="eduBtns">'+btn('Theorieprüfung →',examPage)+'</div><div class="footnote">'+msg('Progression enregistrée sur ce navigateur et cette adresse uniquement.|Progress is saved in this browser at this address only.|Fortschritt gilt nur in diesem Browser unter dieser Adresse.')+resources()+'</div>',2)
 }
 const verdict=ok=>ok?t('Réussi|Passed|Bestanden'):t('Non réussi|Failed|Nicht bestanden')
 function examPage(){
  const draft=state.draft
  shell(eyebrow(t('Examen blanc  /  Permis B|Mock exam  /  Class B|Probeprüfung  /  Klasse B'))+'<h1>Theorie<em>prüfung</em></h1>'+
   '<div class="tiles">'+stat(30,'Questions|Questions|Fragen')+stat('20 + 10','Général + classe B|Core + class B|Grundstoff + Klasse B')+stat(110,'Points possibles|Possible points|Gesamtpunkte')+stat(10,'Points de faute maximum|Maximum penalty points|Maximale Fehlerpunkte')+'</div>'+
   '<div class="brief">'+title(t('Conditions de réussite|Pass criteria|Bestehensregeln'))+
   msg('Échec au-delà de 10 points de faute ou dès deux erreurs à 5 points. Une sélection incomplète ou une question sans réponse coûte tous ses points. Tu peux marquer les questions difficiles. Correction uniquement à la fin.|Fail with over 10 penalty points or two errors worth 5 each. Partial and blank answers lose all points. Flag difficult questions. Feedback only at the end.|Mehr als 10 Fehlerpunkte oder zwei falsche 5-Punkte-Fragen bedeuten nicht bestanden. Unvollständige und leere Antworten zählen als falsch. Markiere schwierige Fragen. Auswertung erst am Ende.')+
   '<div class="eduBtns">'+(draft?btn(t('Reprendre mon examen|Resume exam|Prüfung fortsetzen')+' · '+Object.keys(draft.answers).length+'/30',()=>start(draft.ids.map(id=>byID.get(id)),null,'exam',draft),'primary'):'')+btn(draft?t('Remplacer cet essai|Replace attempt|Versuch ersetzen'):t('Démarrer l’examen blanc|Start mock exam|Probeprüfung starten')+' →',()=>{if(!draft||confirm(t('Remplacer l’examen en cours ?|Replace the exam in progress?|Laufende Prüfung ersetzen?')))start(exam(),null,'exam')},draft?'':'primary')+demo()+'</div></div>'+
   '<div class="footnote">'+disclosure()+msg('Barème d’entraînement inspiré de la FeV, sans les vidéos de l’examen réel.|Practice weights based on the FeV, without official video questions.|Übungsbewertung nach dem Vorbild der FeV, ohne amtliche Videofragen.')+resources()+'</div>',1)
 }

 function start(items,m=null,kind='practice',draft=null){
  if(!items.length||items.some(x=>!x))return
  quiz={items,m,kind,assessment:kind==='exam',i:0,answers:{},flags:{},checked:false,confidence:1,...draft}
  ask()
 }
 function checkpoint(){
  const {assessment,items,i,answers,flags}=quiz
  if(assessment){
   state.draft={ids:items.map(q=>q.id),i,answers,flags}
   save()
  }
 }
 function correction(q){
  const cases=q.c?[q.c]:q.options?.map(o=>o.c)
  const m=program[q.module-1]
  return '<div class="explain">'+(q.type==='number'?'<strong>'+q.why+' = '+String(q.result).replace('.',locale()==='en'?'.':',')+' '+q.unit+'</strong> '+source(q.ref):
   cases.map(c=>'<div class="rule">'+(m.id===2||m.id===14?badge(c.scene):'<span class="miniScene">'+diagram(c.scene)+'</span>')+'<div><b>'+(m.id===2?'Zeichen '+c.cue:t(c.cue))+'</b> · '+t(c.yes)+' '+(context(c,m)||source(c.ref))+insight(m,c)+'</div></div>').join(''))+msg(m.intro)+'</div>'
 }
 function ask(scroll=true){
  const z=quiz,{items,i,assessment:isExam,answers,flags,checked}=z,q=items[i],m=program[q.module-1],a=answers[q.id]||'',isNum=q.type==='number',multi=q.type==='many',match=q.type==='match',review=z.kind==='review'
  const locked=checked||review,ok=correct(q,a)
  const previous=()=>{z.i--;ask()},next=()=>{if(++z.i>=items.length){z.i--;return review?summary():finish()}z.checked=false;z.confidence=1;ask()}
  const wordNext=i+1<items.length?t('Suite|Next|Weiter')+' →':t('Bilan|Results|Ergebnis')
  const phrase=isNum?t('Calcule avec la règle du cours|Use the course rule|Mit der Kursregel berechnen'):match?t('Quel panneau correspond ?|Which sign matches?|Welches Zeichen passt?'):multi?t('Quelles affirmations sont exactes ?|Which statements are correct?|Welche Aussagen sind richtig?'):q.type==='judge'?t('Cette affirmation est-elle correcte ?|Is this statement correct?|Stimmt diese Aussage?'):t('Quelle réponse est correcte ?|Which answer is correct?|Welche Antwort stimmt?')
  const lead=isNum?t(q.title)+' · '+q.value:match?t(q.c.yes):multi?'':(m.id===2?t('Ce panneau|This sign|Dieses Zeichen'):t(q.c.cue))+(q.type==='judge'?' — '+t(q.truth?q.c.yes:q.c.no):'')
  const options=q.type==='judge'?[t('Vrai|True|Richtig'),t('Faux|False|Falsch')]:q.options?.map(o=>match?badge(o.c.scene):(multi?'<span class="miniScene">'+(m.id===2||m.id===14?badge(o.c.scene):diagram(o.c.scene))+'</span><strong>'+(m.id===2?t('Panneau|Sign|Zeichen'):t(o.c.cue))+'</strong>':'')+t(o.yes?o.c.yes:o.c.no))
  function answer(value){
   if(value)answers[q.id]=value
   else delete answers[q.id]
   checkpoint()
  }
  function toggle(j){
   if(locked)return
   const x=String(j)
   answer(multi?(a.includes(x)?a.replace(x,''):(a+x).split('').sort().join('')):x)
   ask(false)
   el.querySelectorAll('.answer')[j].focus({preventScroll:true})
  }
  function check(){
   if(!answers[q.id]||locked)return
   z.checked=true;record(log,q,correct(q,answers[q.id]),z.confidence);save();ask(false)
   el.querySelector('.response').scrollIntoView({block:'nearest'})
  }
  const opts=isNum?'<label class="quantity"><input id="eduNumber" type="text" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="0" aria-label="'+q.unit+'" value="'+(/^[0-9.,]+$/.test(a)?a:'')+'" '+(locked?'disabled':'')+'>'+q.unit+'</label>':
   '<div class="options '+(match?'signs':multi?'illustrated':'')+'">'+options.map((o,j)=>{
    const on=a.includes(String(j)),valid=expected(q).includes(String(j))
    const color=locked?(valid?' right':on?' wrong':''):on?' active':''
    return btn('<span class="letter">'+(locked&&valid?'✓':locked&&on?'×':'ABC'[j])+'</span><span>'+o+'</span>',()=>toggle(j),'answer'+color,(locked?'disabled ':'')+'aria-pressed="'+on+'"')
   }).join('')+'</div>'
  const image=multi||match?'':'<div class="artwork">'+diagram(q.scene||q.c.scene)+'</div>'
  const part=isExam?t('Examen blanc|Mock exam|Probeprüfung'):review?t('Corrigé|Review|Korrektur'):t(m.title)
  const jump=n=>{z.i=n;ask()}
  const nav=isExam?'<div class="qnav">'+items.map((item,j)=>btn(two(j+1),()=>jump(j),'qdot '+(answers[item.id]?'filled ':'')+(flags[item.id]?'flagged ':'')+(i===j?'here':''))).join('')+'</div>':''
  const controls=isExam?
   '<div class="eduBtns">'+btn('‹',previous,'',i?'aria-label="'+t('Précédent|Previous|Zurück')+'"':'disabled')+btn((flags[q.id]?'★ ':'☆ ')+t('Marquer|Flag|Merken'),()=>{flags[q.id]=!flags[q.id];ask(false)},flags[q.id]?'active':'')+
   (i+1<items.length?btn(wordNext,next,'primary'):'')+btn(t('Terminer|Finish|Abgeben'),confirmExam,i+1===items.length?'primary':'')+'</div>':
   locked?'<div class="response" role="status">'+eyebrow(ok?t('✓ Bonne réponse|✓ Correct|✓ Richtig'):t('À corriger|Review this|Korrektur'))+correction(q)+'<div class="eduBtns">'+(review&&i?btn('‹',previous):'')+btn(wordNext,next,'primary')+'</div></div>':
   '<div class="eduBtns confidence">'+[t('Incertain|Unsure|Unsicher'),t('Plutôt sûr|Fairly sure|Ziemlich sicher'),t('Certain|Certain|Sicher')].map((s,j)=>btn(s,()=>{z.confidence=j;ask(false)},j===z.confidence?'active':'','aria-pressed="'+(j===z.confidence)+'"')).join('')+'</div>'+btn(t('Vérifier|Check answer|Prüfen')+' →',check,'primary','id="eduCheck" '+(a?'':'disabled'))
  checkpoint()
  shell('<div class="task"><div class="eduMeta">'+btn('‹ '+(isExam?t('Sauver et quitter|Save and exit|Speichern und schließen'):review?t('Bilan|Results|Ergebnis'):t('Retour|Back|Zurück')),isExam?examPage:review?summary:z.filter?()=>plan(z.filter):z.m?()=>lesson(z.m):overview,'back')+eyebrow(two(i+1)+' / '+two(items.length)+(isExam?' · '+q.points+' '+t('points|points|Punkte'):''))+'</div>'+meter(i+1,items.length)+
   '<div class="caseBox '+(image?'':'wideCase')+'">'+image+'<div>'+eyebrow(part)+title(phrase)+(lead?'<div class="lead">'+lead+'</div>':'')+(multi?msg('Une ou plusieurs réponses. Chaque ligne décrit un cas différent.|One or more answers. Each line is a separate case.|Eine oder mehrere Antworten. Jede Zeile ist ein eigener Fall.'):'')+opts+controls+'</div></div>'+nav+'</div>',isExam||review?1:0,scroll)
  if(isNum&&!locked){
   const input=$('eduNumber')
   input.oninput=()=>{
    input.value=input.value.replace(/[^0-9.,]/g,'')
    answer(input.value)
    if($('eduCheck'))$('eduCheck').disabled=!input.value
    if(isExam)el.querySelectorAll('.qdot')[i].classList.toggle('filled',!!input.value)
   }
   input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(isExam){if(i+1<items.length)next();else confirmExam()}else check()}}
  }
 }
 function confirmExam(){
  const {items,answers,flags}=quiz
  shell('<div class="task">'+eyebrow('Theorieprüfung')+title(t('Remettre ma copie ?|Submit answers?|Prüfung abgeben?'))+
   msg('Les questions sans réponse comptent comme des erreurs. Clique sur un numéro pour le revoir.|Blank answers count as errors. Select a number to return to a question.|Leere Antworten sind Fehler. Klicke auf eine Nummer zur Kontrolle.')+
   '<div class="eduBtns">'+items.map((q,j)=>btn((flags[q.id]?'★ ':'')+two(j+1)+(answers[q.id]?' ✓':' –'),()=>{quiz.i=j;ask()},answers[q.id]?'':'active')).join('')+'<div class="eduBtns">'+btn(t('Continuer|Continue|Weiter'),()=>ask())+btn(t('Confirmer et corriger|Submit and grade|Abgeben und auswerten'),finish,'primary')+'</div></div>',1)
 }
 function finish(){
  const z=quiz
  z.result=score(z.items,z.answers)
  if(z.assessment){
   for(const q of z.items)record(log,q,correct(q,z.answers[q.id]))
   delete state.draft
   history.unshift({at:Date.now(),points:z.result.points,pass:z.result.pass})
   history.splice(20)
   save()
  }
  z.full=z.items;summary()
 }
 function summary(){
  const z=quiz,{m,full,answers,result:{errors:bad,points,pass,double}}=z,wasExam=z.wasExam||z.assessment
  const head=wasExam?verdict(pass):m&&mastered(m,log)?t('Module validé|Module complete|Modul geschafft'):t('Fin de série|Practice complete|Runde beendet')
  shell('<div class="task">'+eyebrow(wasExam?'Theorieprüfung':m?t(m.title):t('Révisions|Practice|Übungen'))+'<h1>'+head+'</h1>'+
   '<div class="tiles">'+stat((full.length-bad.length)+' / '+full.length,'Bonnes réponses|Correct answers|Richtig beantwortet')+
   (wasExam?stat(points,'Points de faute|Penalty points|Fehlerpunkte'):stat(bad.length,'À corriger|To review|Zu korrigieren'))+'</div>'+
   (double&&wasExam?msg('Deux erreurs à 5 points entraînent un échec.|Two 5-point errors mean failure.|Zwei falsche 5-Punkte-Fragen führen zum Nichtbestehen.'):'')+
   '<div class="eduBtns">'+(bad.length?btn(t('Rejouer les erreurs|Retry mistakes|Fehler wiederholen'),()=>start(bad,m),'primary'):'')+
   (m&&mastered(m,log)&&program[m.id]?btn(t('Module suivant|Next module|Nächstes Modul')+' →',()=>lesson(program[m.id]),'primary'):'')+
   btn(t('Voir le corrigé|Review answers|Lösungen ansehen'),()=>{z.kind='review';z.assessment=false;z.i=0;z.items=full;z.wasExam=wasExam;ask()})+
   (z.filter?btn(planName(),()=>plan(z.filter)):m?btn(t('Retour au cours|Back to lesson|Zum Kurs'),()=>lesson(m))+btn(t('Au volant|Drive|Fahren')+' →',()=>goDrive(m)):btn(wasExam?'Theorieprüfung':sectionNames()[2],wasExam?examPage:progress))+'</div>'+
   bad.map(q=>'<div class="mistake">'+eyebrow(two(full.indexOf(q)+1)+' · '+t(program[q.module-1].title))+(q.type==='number'?'<p>'+t(q.title)+' · '+q.value+'</p>':'')+correction(q)+'</div>').join('')+'</div>',wasExam?1:0)
 }
 $('learn').onclick=()=>course.home()
 $('exam').onclick=()=>course.exam()
 $('myProgress').onclick=progress
}
