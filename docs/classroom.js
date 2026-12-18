import {chapters,items,byId,answerKey,isRight,remember,known,solid,share,dueNow,session,mix,mock,grade,readiness} from './chapters.js'
import {picture} from './junction.js'
import {symbolIndex} from './symbols.js'

export function classroom({t,locale,btn,shell,eyebrow,title,msg,meter,two,badge,legacy,intro}){
 const key='db-kurs-v1'
 let data={},quiz=null
 try{data=JSON.parse(localStorage.getItem(key))||{}}catch{}
 data.log||={};data.history||=[]
 const log=data.log
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
 const pct=x=>Math.round(100*x)+' %'
 const num=v=>String(v).replace('.',locale()==='en'?'.':',')
 const validated=()=>chapters.filter(c=>share(log,c.items)>=.9).length
 const art=q=>q.junction?picture(q):q.art?(symbolIndex.has(q.art)?badge(q.art):''):''
 const tile=(n,label)=>'<div class="tile"><b>'+n+'</b>'+t(label)+'</div>'

 function ready(){
  const r=readiness(log,data.history)
  const rows=[
   [r.per.every(p=>p.known>=.9),'Chaque leçon réussie à 90 % au moins|Every lesson passed at 90% or more|Jede Lektion zu mindestens 90 % gelöst',validated()+' / 14'],
   [r.solid>=.8,'80 % des questions maîtrisées dans la durée (réussies après 1 et 3 jours)|80% of questions mastered over time (right after 1 and 3 days)|80 % der Fragen dauerhaft sicher (richtig nach 1 und 3 Tagen)',pct(r.solid)],
   [r.streak,'Les 5 derniers examens blancs réussis|Last 5 mock exams passed|Die letzten 5 Probeprüfungen bestanden',r.last.filter(h=>h.pass).length+' / 5']
  ]
  return {r,ok:rows.every(x=>x[0]),html:'<div class="ready">'+rows.map(([ok,s,v])=>'<div class="'+(ok?'met':'')+'"><span>'+(ok?'✓':'○')+'</span><p>'+t(s)+'</p><b>'+v+'</b></div>').join('')+'</div>'}
 }

 function home(){
  const z=ready(),due=dueNow(log),next=chapters.find(c=>share(log,c.items)<.9)||chapters[0]
  shell('<div class="studyHero"><div>'+eyebrow(t('Permis B  /  14 leçons du programme officiel|Class B  /  14 lessons of the official syllabus|Klasse B  /  14 Lektionen nach Lehrplan'))+
   '<h1>Learn die <em>Theorie</em></h1>'+msg('Lis la leçon, réponds sans regarder, corrige tes erreurs, puis reviens les jours suivants. Une question n’est maîtrisée qu’après avoir été réussie à plusieurs jours d’intervalle.|Read the lesson, answer without looking, fix your mistakes, then come back on later days. A question only counts as mastered once answered right several days apart.|Lies die Lektion, antworte ohne nachzusehen, korrigiere Fehler und komm an den folgenden Tagen wieder. Eine Frage gilt erst als sicher, wenn sie an verschiedenen Tagen richtig war.')+
   '<div class="eduBtns">'+btn(t('Séance du jour|Today’s session|Heutige Einheit')+' · '+(due.length?due.length+' '+t('à revoir|due|fällig'):t('nouvelles questions|new questions|neue Fragen')),()=>start(session(log,next),'practice'),'primary')+
   btn(t('Leçon|Lesson|Lektion')+' '+two(next.id)+' →',()=>lesson(next))+btn('Theorieprüfung',exam)+'</div></div>'+
   '<div class="eduStat">'+eyebrow(z.ok?t('Prêt pour l’examen|Ready for the test|Prüfungsreif'):t('Préparation à l’examen|Test readiness|Prüfungsreife'))+'<strong>'+pct(z.r.known)+'</strong>'+meter(z.r.known,1)+
   '<p>'+items.filter(q=>known(log,q)).length+' / '+items.length+' '+t('questions réussies|questions answered right|Fragen richtig')+' · '+pct(z.r.solid)+' '+t('maîtrisées|mastered|sicher')+'</p></div></div>'+
   title(t('Critères de préparation|Readiness criteria|Kriterien der Prüfungsreife'))+z.html+
   '<div class="beginners single">'+intro()+'</div><div class="catalogue">'+chapters.map(card).join('')+'</div>'+
   '<div class="eduBtns">'+btn(t('Cas pratiques illustrés (28 fiches)|Illustrated practice cases (28 sheets)|Illustrierte Praxisfälle (28 Blätter)')+' →',legacy)+'</div>')
 }
 function card(c){
  const k=share(log,c.items),s=share(log,c.items,solid)
  return btn('<div class="unitBody">'+eyebrow((k>=.9?'✓ ':'')+t('Leçon|Lesson|Lektion')+' '+two(c.id)+(c.id>12?' · '+t('Spécifique B|Class B|Zusatzstoff B'):''))+'<strong>'+t(c.title)+'</strong>'+meter(k,1)+
   '<div class="eduMeta"><span>'+c.items.length+' '+t('questions|questions|Fragen')+'</span><span>'+pct(k)+' · '+pct(s)+' '+t('maîtrisé|mastered|sicher')+'</span></div></div>',()=>lesson(c),'unit')
 }
 function lesson(c){
  data.last=c.id;save()
  const k=share(log,c.items),open=c.items.filter(q=>!known(log,q))
  shell('<div class="eduBtns">'+btn('‹ '+t('Toutes les leçons|All lessons|Alle Lektionen'),home,'back')+eyebrow(t('Leçon|Lesson|Lektion')+' '+two(c.id)+' / 14')+'</div>'+
   '<div class="reader"><div><h1>'+t(c.title)+'</h1><ul class="goals">'+c.goals.map(g=>'<li>'+t(g)+'</li>').join('')+'</ul></div>'+
   '<aside class="goal">'+eyebrow(t('Validation|Completion|Abschluss'))+'<b>'+pct(k)+'</b>'+meter(k,1)+msg('Leçon validée à 90 %. La maîtrise demande ensuite des révisions espacées.|Lesson complete at 90%. Mastery then needs spaced reviews.|Lektion geschafft ab 90 %. Sicherheit kommt durch verteiltes Wiederholen.')+
   btn(t('Test de la leçon|Lesson test|Lektionstest')+' · '+(open.length||c.items.length),()=>start(mix(open.length?open:c.items).slice(0,30),'practice',c),'primary')+'</aside></div>'+
   c.sections.map((s,i)=>'<section class="lessonPart">'+title(two(i+1)+'  '+t(s.title))+s.text.map(x=>x.kind==='key'?'<p class="keypoint">'+t(x.s)+'</p>':'<p>'+t(x.s)+'</p>').join('')+
    (s.items.length?'<div class="eduBtns">'+btn(t('Vérifier ma compréhension|Check my understanding|Verständnis prüfen')+' · '+Math.min(s.items.length,12)+' · '+s.items.filter(q=>known(log,q)).length+' / '+s.items.length+' '+t('réussies|right|richtig'),()=>start(mix(s.items.filter(q=>!known(log,q))).concat(mix(s.items.filter(q=>known(log,q)))).slice(0,12),'practice',c))+'</div>':'')+'</section>').join('')+
   '<div class="eduBtns">'+(chapters[c.id]?btn(t('Leçon suivante|Next lesson|Nächste Lektion')+' →',()=>lesson(chapters[c.id])):'')+btn('‹ '+t('Toutes les leçons|All lessons|Alle Lektionen'),home)+'</div>')
 }

 function start(list,kind,c=null,draft=null){
  if(!list.length)return home()
  quiz={list,kind,c,i:0,answers:{},flags:{},checked:false,...draft}
  ask()
 }
 function keep(){
  if(quiz.kind==='exam'){data.draft={ids:quiz.list.map(q=>q.id),i:quiz.i,answers:quiz.answers,flags:quiz.flags};save()}
 }
 function back(){quiz.kind==='exam'?exam():quiz.c?lesson(quiz.c):home()}
 function ask(){
  const z=quiz,q=z.list[z.i],a=z.answers[q.id]||'',test=z.kind==='exam',review=z.kind==='review',locked=z.checked||review
  const go=n=>{z.i=n;z.checked=false;ask()}
  const next=()=>z.i+1<z.list.length?go(z.i+1):review?summary():test?confirm():summary()
  const put=v=>{if(v)z.answers[q.id]=v;else delete z.answers[q.id];keep()}
  const toggle=j=>{if(locked)return;const x=String(j);put(a.includes(x)?a.replace(x,''):(a+x).split('').sort().join(''));ask()}
  const check=()=>{if(!z.answers[q.id])return;z.checked=true;remember(log,q,isRight(q,z.answers[q.id]));save();ask()}
  const key=answerKey(q),ok=isRight(q,a)
  const body=q.type==='number'?
   '<label class="quantity"><input id="kursNumber" type="text" inputmode="decimal" autocomplete="off" maxlength="8" value="'+(/^[0-9.,]+$/.test(a)?a:'')+'" '+(locked?'disabled':'')+'> '+q.unit+'</label>'+(locked&&!ok?'<p class="solution">'+num(q.result)+' '+q.unit+'</p>':''):
   '<div class="options">'+q.options.map((o,j)=>{
    const on=a.includes(String(j)),valid=key.includes(String(j)),cls=locked?(valid?' right':on?' wrong':''):on?' active':''
    return btn('<span class="letter">'+(locked?(valid?'✓':on?'×':'ABC'[j]):on?'■':'ABC'[j])+'</span><span>'+t(o.s)+'</span>',()=>toggle(j),'answer'+cls,(locked?'disabled ':'')+'aria-pressed="'+on+'"')
   }).join('')+'</div>'
  const picture=art(q)
  const nav=test?'<div class="qnav">'+z.list.map((x,j)=>btn(two(j+1),()=>go(j),'qdot '+(z.answers[x.id]?'filled ':'')+(z.flags[x.id]?'flagged ':'')+(j===z.i?'here':''))).join('')+'</div>':''
  const foot=test?'<div class="eduBtns">'+btn('‹',()=>go(z.i-1),'',z.i?'':'disabled')+btn((z.flags[q.id]?'★ ':'☆ ')+t('Marquer|Flag|Merken'),()=>{z.flags[q.id]=!z.flags[q.id];keep();ask()})+(z.i+1<z.list.length?btn(t('Suite|Next|Weiter')+' →',next,'primary'):'')+btn(t('Remettre|Submit|Abgeben'),confirm,z.i+1===z.list.length?'primary':'')+'</div>':
   locked?'<div class="response">'+eyebrow(review?'':ok?t('✓ Exact|✓ Correct|✓ Richtig'):t('Pas encore|Not yet|Noch nicht'))+(q.why?'<p>'+t(q.why)+'</p>':'')+'<p class="ref">'+(q.junction?t('Priorités : StVO § 8 et § 9|Priority: StVO § 8 and § 9|Vorfahrt: StVO § 8 und § 9'):t('Référence du catalogue|Catalogue reference|Katalog-Bezug')+' '+q.ref)+'</p><div class="eduBtns">'+(review&&z.i?btn('‹',()=>go(z.i-1)):'')+btn(z.i+1<z.list.length?t('Suite|Next|Weiter')+' →':t('Bilan|Results|Ergebnis'),next,'primary')+'</div></div>':
   '<div class="eduBtns">'+btn(t('Vérifier|Check|Prüfen'),check,'primary','id="kursCheck" '+(a?'':'disabled'))+'</div>'
  shell('<div class="task"><div class="eduMeta">'+btn('‹ '+(test?t('Sauver et quitter|Save and exit|Speichern und schließen'):t('Retour|Back|Zurück')),test?()=>{keep();exam()}:back,'back')+eyebrow(two(z.i+1)+' / '+z.list.length+' · '+q.points+' '+t('points|points|Punkte'))+'</div>'+nav+
   '<div class="caseBox '+(picture?'':'wideCase')+'">'+(picture?'<div class="artwork">'+picture+'</div>':'')+'<div>'+eyebrow(t(chapters[q.chapter-1].title))+'<h2>'+t(q.stem)+'</h2>'+
   (q.type==='number'?msg('Écris le nombre.|Type the number.|Zahl eingeben.'):msg('Une ou plusieurs réponses sont justes.|One or more answers are correct.|Eine oder mehrere Antworten sind richtig.'))+body+foot+'</div></div></div>',test?1:0)
  const input=document.getElementById('kursNumber')
  if(input&&!locked){
   input.focus()
   input.oninput=()=>{input.value=input.value.replace(/[^0-9.,]/g,'');put(input.value);const b=document.getElementById('kursCheck');if(b)b.disabled=!input.value}
   input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();test?next():check()}}
  }
 }
 function confirm(){
  const z=quiz,empty=z.list.filter(q=>!z.answers[q.id]).length
  shell('<div class="task">'+eyebrow('Theorieprüfung')+title(t('Remettre ta copie ?|Submit your answers?|Prüfung abgeben?'))+
   (empty?msg(empty+' '+t('question(s) sans réponse comptent comme fautes.|unanswered question(s) count as errors.|unbeantwortete Frage(n) zählen als Fehler.')):'')+
   '<div class="eduBtns">'+btn(t('Revoir|Review|Zurück'),()=>ask())+btn(t('Remettre et corriger|Submit and grade|Abgeben und auswerten'),finish,'primary')+'</div></div>',1)
 }
 function finish(){
  const z=quiz
  z.result=grade(z.list,z.answers)
  if(z.kind==='exam'){
   for(const q of z.list)remember(log,q,isRight(q,z.answers[q.id]))
   data.history.unshift({at:Date.now(),points:z.result.points,pass:z.result.pass});data.history.splice(30);delete data.draft;save()
  }
  z.wasExam=z.kind==='exam';summary()
 }
 function summary(){
  const z=quiz,r=z.result||grade(z.list,z.answers),bad=r.errors
  const head=z.wasExam?(r.pass?t('Réussi|Passed|Bestanden'):t('Non réussi|Failed|Nicht bestanden')):t('Fin de série|Set complete|Runde beendet')
  shell('<div class="task">'+eyebrow(z.wasExam?'Theorieprüfung':z.c?t(z.c.title):t('Séance|Session|Einheit'))+'<h1>'+head+'</h1><div class="tiles">'+
   tile((z.list.length-bad.length)+' / '+z.list.length,'Bonnes réponses|Correct answers|Richtig')+(z.wasExam?tile(r.points,'Points de faute (10 max)|Penalty points (max 10)|Fehlerpunkte (max. 10)'):tile(bad.length,'À revoir|To review|Zu wiederholen'))+'</div>'+
   (z.wasExam&&r.double?msg('Deux erreurs à 5 points : échec, comme à l’examen réel.|Two 5-point errors: fail, as in the real test.|Zwei Fehler mit 5 Punkten: nicht bestanden, wie in der echten Prüfung.'):'')+
   '<div class="eduBtns">'+(bad.length?btn(t('Refaire mes erreurs|Retry my mistakes|Fehler wiederholen'),()=>start(mix(bad),'practice',z.c),'primary'):'')+
   btn(t('Voir le corrigé|Review answers|Lösungen ansehen'),()=>{z.kind='review';z.i=0;z.checked=true;ask()})+(z.c?btn(t('Retour à la leçon|Back to lesson|Zur Lektion'),()=>lesson(z.c)):'')+btn(t('Accueil du cours|Course home|Kursübersicht'),home)+'</div></div>',z.wasExam?1:0)
 }
 function exam(){
  const draft=data.draft,hist=data.history
  shell(eyebrow(t('Examen blanc  /  Permis B|Mock exam  /  Class B|Probeprüfung  /  Klasse B'))+'<h1>Theorie<em>prüfung</em></h1>'+
   '<div class="tiles">'+tile(30,'Questions|Questions|Fragen')+tile('20 + 10','Tronc commun + spécifique B|Core + class B|Grundstoff + Zusatzstoff')+tile('≈ 110','Points|Points|Punkte')+tile(10,'Points de faute maximum|Maximum penalty points|Maximale Fehlerpunkte')+'</div>'+
   msg('Comme à l’examen réel : chaque question vaut 2 à 5 points, une réponse incomplète compte comme fausse, plus de 10 points de faute ou deux erreurs à 5 points font échouer. Corrigé à la fin seulement.|As in the real test: each question is worth 2 to 5 points, an incomplete answer counts as wrong, more than 10 penalty points or two 5-point errors fail. Graded only at the end.|Wie in der echten Prüfung: Jede Frage zählt 2 bis 5 Punkte, unvollständige Antworten gelten als falsch, mehr als 10 Fehlerpunkte oder zwei falsche 5-Punkte-Fragen führen zum Nichtbestehen. Auswertung erst am Ende.')+
   '<div class="eduBtns">'+(draft?btn(t('Reprendre mon examen|Resume my exam|Prüfung fortsetzen')+' · '+Object.keys(draft.answers).length+' / 30',()=>start(draft.ids.map(id=>byId.get(id)).filter(Boolean),'exam',null,draft),'primary'):'')+
   btn(t('Nouvel examen blanc|New mock exam|Neue Probeprüfung'),()=>{delete data.draft;start(mock(),'exam')},draft?'':'primary')+btn('‹ '+t('Cours|Course|Kurs'),home)+'</div>'+
   title(t('Derniers essais|Recent attempts|Letzte Versuche'))+(hist.length?hist.slice(0,10).map(h=>'<div class="hist"><span>'+new Date(h.at).toLocaleDateString(locale())+'</span><b class="'+(h.pass?'positive':'negative')+'">'+(h.pass?t('Réussi|Passed|Bestanden'):t('Non réussi|Failed|Nicht bestanden'))+'</b><span>'+h.points+' '+t('points de faute|penalty points|Fehlerpunkte')+'</span></div>').join(''):msg('Aucun essai pour l’instant.|No attempts yet.|Noch keine Versuche.')),1)
 }
 function stats(){
  const z=ready()
  return title(t('Cours théorique|Theory course|Theoriekurs'))+'<div class="tiles">'+tile(validated()+' / 14','Leçons validées|Lessons complete|Lektionen geschafft')+tile(pct(z.r.known),'Questions réussies|Questions right|Fragen richtig')+tile(pct(z.r.solid),'Maîtrisées dans la durée|Mastered over time|Dauerhaft sicher')+tile(dueNow(log).length,'À revoir maintenant|Due now|Jetzt fällig')+'</div>'+z.html
 }
 return {home,exam,stats,validated,count:()=>items.length}
}
