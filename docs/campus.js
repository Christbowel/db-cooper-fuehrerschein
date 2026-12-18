import {paths,rooms,roomByID,ranks,qid,check,mask,allQuestions} from './rooms.js'
const levels=['Facile|Easy|Leicht','Moyen|Medium|Mittel','Difficile|Hard|Schwer']
const worth=[0,20,30,40]
const icons={vorfahrt:'M12 20L3 5h18z',tempo:'M4 17a8 8 0 1116 0M12 17l4-6M9 20h6',signal:'M9 3h6v18H9zM12 7.5v.01M12 12v.01M12 16.5v.01',autobahn:'M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v3',wetter:'M7 15a4 4 0 01.4-8 6 6 0 0111.3 2A3 3 0 0118 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3',schwache:'M12 4.5v.01M12 8v6M12 14l-3 6M12 14l3 6M8 10l4-2 4 2',promille:'M7 3h10l-1.5 8a3.5 3.5 0 01-7 0zM12 14.5V21M9 21h6',probezeit:'M5 3h14v18H5zM9 8h3.2a2.3 2.3 0 010 4.6H9V8zM9 12.6V17',papiere:'M6 3h9l3 3v15H6zM9 10h6M9 14h6M9 18h4',panne:'M12 3L2 20h20zM12 9v5M12 17v.01',weiterbildung:'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6'}
const icon=r=>'<span class="roomIcon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[r.id]+'"/></svg></span>'
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
export function campus({t,locale,btn,shell,eyebrow,link,title,msg,meter}){
 const key='db-campus-v1'
 let data={}
 try{data=JSON.parse(localStorage.getItem(key))||{}}catch{}
 data.done||={};data.cases||={};data.days||=[];data.cold||=0
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
 let timer=null,opened=new Map
 const stop=()=>{if(timer){clearInterval(timer);timer=null}}
 const pathOf=r=>paths.find(p=>p.rooms.includes(r.id))
 const level=r=>pathOf(r).level
 const qs=r=>r.tasks.flatMap((k,j)=>k.qs.map((q,i)=>({q,id:qid(r,j,i)})))
 const solved=r=>qs(r).filter(x=>data.done[x.id]).length
 const taskDone=(r,j)=>r.tasks[j].qs.every((q,i)=>data.done[qid(r,j,i)])
 const caseDone=r=>!!data.cases[r.id]?.shown
 const roomDone=r=>solved(r)===qs(r).length&&caseDone(r)
 const pct=r=>Math.round(100*(solved(r)+(caseDone(r)?1:0))/(qs(r).length+1))
 const pathDone=p=>p.rooms.every(id=>roomDone(roomByID.get(id)))
 function xp(){
  let n=data.cold*10
  for(const r of rooms){
   for(const {id} of qs(r))if(data.done[id])n+=data.done[id].hint?worth[level(r)]/2:worth[level(r)]
   if(caseDone(r))n+=60
   if(roomDone(r))n+=50
  }
  return n
 }
 const maxXP=()=>rooms.reduce((n,r)=>n+qs(r).length*worth[level(r)]+110,0)
 function rank(n=xp()){
  let i=ranks.length-1
  while(i&&ranks[i][0]>n)i--
  return {i,name:t(ranks[i][1]),next:ranks[i+1]}
 }
 function streak(){
  const set=new Set(data.days),d=new Date()
  if(!set.has(day(d)))d.setDate(d.getDate()-1)
  let n=0
  while(set.has(day(d))){n++;d.setDate(d.getDate()-1)}
  return n
 }
 function mark(){const d=day();if(!data.days.includes(d)){data.days.push(d);data.days.splice(0,data.days.length-60)}}
 const pill=(n,cls='')=>'<span class="pill lv'+n+' '+cls+'">'+t(levels[n-1])+'</span>'
 const unit=q=>q.u?' '+t(q.u):''
 const shown=q=>t(q.f||q.a[0]).replace('.',locale()==='en'?'.':q.n!==undefined?',':'.')
 function rankCard(){
  const n=xp(),r=rank(n),base=ranks[r.i][0],top=r.next?r.next[0]:maxXP()
  return '<div class="rankCard">'+eyebrow(t('Rang|Rank|Rang'))+'<strong>'+r.name+'</strong>'+meter(n-base,Math.max(1,top-base))+
   '<div class="rankStats"><span><b>'+n+'</b> XP</span><span><b>'+streak()+'</b> '+t('jours d’affilée|day streak|Tage in Folge')+'</span><span><b>'+rooms.filter(roomDone).length+' / '+rooms.length+'</b> rooms</span></div>'+
   (r.next?'<small>'+(r.next[0]-n)+' XP → '+t(r.next[1])+'</small>':'<small>'+t('Rang maximal atteint|Top rank reached|Höchster Rang erreicht')+'</small>')+'</div>'
 }
 const tile=r=>btn(icon(r)+'<span class="roomText"><span class="roomHead">'+pill(level(r))+'<small>'+r.mins+' min</small>'+(roomDone(r)?'<small class="solvedTag">✓ '+t('Terminée|Complete|Abgeschlossen')+'</small>':'')+'</span><strong>'+t(r.title)+'</strong><span class="roomBar">'+meter(pct(r),100)+'<small>'+pct(r)+' %</small></span></span>',()=>room(r),'roomTile')
 function home(){
  stop()
  shell('<div class="studyHero campusHero"><div>'+eyebrow(t('Parcours guidés  /  Rooms et études de cas|Guided paths  /  Rooms and case studies|Lernpfade  /  Rooms und Fallstudien'))+'<h1>'+t('Parcours|Learning|Lern')+' <em>'+t('de théorie|paths|pfade')+'</em></h1>'+
   msg('Chaque room combine un cours structuré, des tâches à réponse libre et une étude de cas à discuter. Tape tes réponses, gagne de l’XP, garde ta série de jours et obtiens un certificat par parcours.|Each room combines a structured lecture, free-answer tasks and a case to discuss. Type your answers, earn XP, keep your daily streak and get a certificate for each path.|Jeder Room verbindet eine strukturierte Lektion, Aufgaben mit freier Antwort und eine Fallstudie. Antworten eintippen, XP sammeln, Serie halten und pro Lernpfad ein Zertifikat erhalten.')+
   '<div class="eduBtns">'+btn(t('Continuer|Continue|Weiter')+' · '+t(next().title)+' →',()=>room(next()),'primary')+btn(t('Appel à froid · 5 questions|Cold call · 5 questions|Kaltstart · 5 Fragen'),cold)+'</div></div>'+rankCard()+'</div>'+
   paths.map(p=>{
    const list=p.rooms.map(id=>roomByID.get(id)),done=list.filter(roomDone).length
    return '<section class="path">'+'<div class="pathHead"><div>'+eyebrow(t('Parcours|Path|Lernpfad')+' '+p.id+' · '+done+' / '+list.length+' rooms')+'<h2>'+t(p.title)+'</h2>'+msg(p.lead)+'</div>'+pill(p.level)+'</div>'+
     '<div class="roomGrid">'+list.map(tile).join('')+'</div>'+(pathDone(p)?'<div class="eduBtns">'+btn(t('Voir mon certificat|View certificate|Zertifikat ansehen'),()=>certificate(p),'primary')+'</div>':'')+'</section>'
   }).join('')+
   '<div class="footnote">'+msg('Réponses acceptées en français, anglais ou allemand. Les chiffres acceptent la virgule ou le point. Un indice divise les points de la question par deux. Contenu indépendant à vérifier avec ton auto-école.|Answers accepted in French, English or German. Numbers accept comma or point. A hint halves the points for that question. Independent content to check with your driving school.|Antworten auf Deutsch, Englisch oder Französisch. Zahlen mit Komma oder Punkt. Ein Tipp halbiert die Punkte der Frage. Unabhängige Inhalte, bitte mit der Fahrschule abgleichen.')+'</div>',3)
 }
 const next=()=>rooms.find(r=>!roomDone(r))||rooms[0]
 function room(r,focus){
  stop()
  const p=pathOf(r),open=opened.get(r.id)||new Set([Math.max(0,r.tasks.findIndex((k,j)=>!taskDone(r,j)))])
  opened.set(r.id,open)
  const ix=rooms.indexOf(r)
  const head='<div class="eduBtns">'+btn('‹ '+t('Tous les parcours|All paths|Alle Lernpfade'),home,'back')+eyebrow(t('Parcours|Path|Lernpfad')+' '+p.id+' · '+t(p.title))+'</div>'+
   '<div class="roomHero"><div><div class="roomHead">'+pill(p.level)+'<small>'+r.mins+' min</small><small>'+(qs(r).length*worth[p.level]+110)+' XP</small><small>#'+r.tag+'</small></div><h1>'+t(r.title)+'</h1>'+
   '<div class="roomBar">'+meter(pct(r),100)+'<small>'+pct(r)+' %</small></div></div>'+rankCard()+'</div>'
  const syllabus='<div class="syllabus"><div>'+eyebrow(t('Objectifs d’apprentissage|Learning objectives|Lernziele'))+'<ol>'+r.goals.map(g=>'<li>'+t(g)+'</li>').join('')+'</ol></div>'+
   '<div>'+eyebrow(t('Lectures obligatoires|Required reading|Pflichtlektüre'))+'<ul class="readings">'+r.reading.map(([a,b])=>'<li>'+link(a,b)+'</li>').join('')+'</ul></div>'+
   '<div>'+eyebrow(t('Vocabulaire de l’examen|Exam vocabulary|Prüfungswortschatz'))+'<dl class="terms">'+r.terms.map(([de,tr])=>'<dt lang="de">'+de+'</dt><dd>'+(locale()==='de'?'':tr.split('|')[locale()==='en'?1:0])+'</dd>').join('')+'</dl></div></div>'
  const tasks=r.tasks.map((k,j)=>{
   const ok=taskDone(r,j),isOpen=open.has(j)
   return '<section class="taskCard'+(ok?' done':'')+(isOpen?' open':'')+'">'+btn('<span class="taskNo">'+t('Tâche|Task|Aufgabe')+' '+(j+1)+'</span><span class="taskName">'+t(k.title)+'</span><span class="taskState">'+(ok?'✓':k.qs.filter((q,i)=>data.done[qid(r,j,i)]).length+' / '+k.qs.length)+'</span>',()=>{open.has(j)?open.delete(j):open.add(j);room(r)},'taskToggle','aria-expanded="'+isOpen+'"')+
    (isOpen?'<div class="taskBody"><div class="lecture">'+k.body.map(b=>'<p>'+t(b)+'</p>').join('')+'</div>'+(k.tip?'<aside class="tipBox">'+eyebrow(t('Conseil d’examen|Exam tip|Prüfungstipp'))+'<p>'+t(k.tip)+'</p></aside>':'')+
     '<div class="answers">'+eyebrow(t('Réponds aux questions ci-dessous|Answer the questions below|Beantworte die Fragen'))+k.qs.map((q,i)=>question(r,j,i,q)).join('')+'</div></div>':'')+'</section>'
  }).join('')
  const c=r.case,mine=data.cases[r.id]||{},ready=(mine.text||'').trim().length>=40
  const study='<section class="caseStudy">'+eyebrow(t('Étude de cas · méthode des cas|Case study · case method|Fallstudie · Fallmethode'))+'<h2>'+t(c.title)+'</h2>'+c.story.map(s=>'<p>'+t(s)+'</p>').join('')+
   '<h3>'+t('Questions de discussion|Discussion questions|Diskussionsfragen')+'</h3><ol>'+c.ask.map(a=>'<li>'+t(a)+'</li>').join('')+'</ol>'+
   '<label class="notes"><span>'+t('Ta position argumentée, avant de lire l’analyse (40 caractères minimum)|Your reasoned position before reading the analysis (40 characters minimum)|Deine begründete Position vor der Analyse (mindestens 40 Zeichen)')+'</span><textarea id="caseNotes" rows="5" maxlength="2000">'+esc(mine.text||'')+'</textarea></label>'+
   (mine.shown?'<div class="teaching">'+eyebrow(t('Analyse de l’instructeur|Instructor’s analysis|Analyse der Lehrkraft'))+'<ol>'+c.note.map(n=>'<li>'+t(n)+'</li>').join('')+'</ol></div>':
    '<div class="eduBtns">'+btn(t('Voir l’analyse · +60 XP|Reveal analysis · +60 XP|Analyse zeigen · +60 XP'),()=>{data.cases[r.id]={text:$('caseNotes').value,shown:true};mark();save();room(r,'case')},'primary','id="reveal" '+(ready?'':'disabled'))+'</div>')+'</section>'
  const done=roomDone(r)?'<div class="roomDone">'+icon(r)+eyebrow('✓ Room '+t('terminée|complete|abgeschlossen'))+'<strong>'+t('Badge obtenu|Badge earned|Abzeichen erhalten')+' · #'+r.tag+'</strong>'+(pathDone(p)?btn(t('Certificat du parcours|Path certificate|Zertifikat des Lernpfads'),()=>certificate(p),'primary'):'')+'</div>':''
  const nav='<div class="eduBtns roomNav">'+(ix?btn('‹ '+t(rooms[ix-1].title),()=>room(rooms[ix-1])):'')+(rooms[ix+1]?btn(t(rooms[ix+1].title)+' →',()=>room(rooms[ix+1]),roomDone(r)?'primary':''):'')+'</div>'
  shell(head+syllabus+'<div class="tasks">'+tasks+'</div>'+study+done+nav,3,!focus)
  const $=id=>document.getElementById(id)
  const notes=$('caseNotes')
  if(notes)notes.oninput=()=>{
   data.cases[r.id]={...data.cases[r.id],text:notes.value};save()
   const b=$('reveal');if(b)b.disabled=notes.value.trim().length<40
  }
  for(const input of document.querySelectorAll('#academy .qInput'))input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.closest('.qRow').querySelector('.qSubmit').click()}}
  if(focus==='case')document.querySelector('#academy .teaching')?.scrollIntoView({block:'nearest'})
  else if(focus){
   const row=document.getElementById(focus)
   const next=row?.closest('.answers')?.querySelector('.qRow:not(.solved) .qInput')
   if(next)next.focus({preventScroll:true});else row?.scrollIntoView({block:'nearest'})
  }
 }
 function question(r,j,i,q){
  const id=qid(r,j,i),got=data.done[id],hint=data.hint?.[id],rid='q-'+id.replace(/\./g,'-')
  const submit=b=>{
   const input=b.closest('.qRow').querySelector('.qInput'),value=input.value
   if(!value.trim())return
   if(check(q,value)){data.done[id]={at:Date.now(),hint:!!hint};mark();save();room(r,rid)}
   else{const row=b.closest('.qRow');row.classList.remove('miss');void row.offsetWidth;row.classList.add('miss');row.querySelector('.qFeedback').textContent=t('Pas encore. Relis le cours ou demande un indice.|Not yet. Reread the lecture or ask for a hint.|Noch nicht. Lies nochmal oder nimm einen Tipp.')}
  }
  const showHint=()=>{(data.hint||={})[id]=1;save();room(r,rid)}
  return '<div class="qRow'+(got?' solved':'')+'" id="'+rid+'"><p>'+t(q.q)+'</p><div class="qLine">'+
   (got?'<span class="qAnswer">'+esc(shown(q))+unit(q)+'</span><span class="qOk">✓ '+t('Correct|Correct|Richtig')+' · +'+(got.hint?worth[level(r)]/2:worth[level(r)])+' XP</span>':
   '<input class="qInput" type="text" autocomplete="off" spellcheck="false" aria-label="'+t('Réponse|Answer|Antwort')+'" placeholder="'+t('Format|Answer format|Format')+' : '+mask(shown(q))+unit(q)+'">'+btn(t('Valider|Submit|Senden'),submit,'qSubmit primary')+(hint?'':btn(t('Indice|Hint|Tipp'),showHint,'qHint')))+
   '</div>'+(hint&&!got?'<div class="qHintText">'+t(q.h)+'</div>':'')+'<div class="qFeedback" aria-live="polite"></div></div>'
 }
 function certificate(p){
  stop()
  const list=p.rooms.map(id=>roomByID.get(id)),last=Math.max(...list.flatMap(r=>qs(r).map(x=>data.done[x.id]?.at||0)))
  shell('<div class="eduBtns noPrint">'+btn('‹ '+t('Tous les parcours|All paths|Alle Lernpfade'),home,'back')+'</div>'+
   '<div class="certificate"><div class="certSeal">DB</div>'+eyebrow('D.B. Cooper Fahrschule · Darmstadt')+'<h1>'+t('Certificat de réussite|Certificate of completion|Abschlusszertifikat')+'</h1>'+
   '<p>'+t('Décerné à|Awarded to|Verliehen an')+'</p><input id="certName" class="certName" maxlength="60" placeholder="'+t('Ton nom|Your name|Dein Name')+'" value="'+esc(data.name||'')+'">'+
   '<p>'+t('pour avoir terminé le parcours|for completing the path|für den Abschluss des Lernpfads')+'</p><h2>'+t(p.title)+'</h2><ul>'+list.map(r=>'<li>'+t(r.title)+'</li>').join('')+'</ul>'+
   '<p class="certDate">'+new Date(last||Date.now()).toLocaleDateString(locale(),{year:'numeric',month:'long',day:'numeric'})+' · '+xp()+' XP · '+rank().name+'</p>'+
   '<small>'+t('Entraînement indépendant. Ce certificat ne remplace pas l’examen officiel.|Independent practice. This certificate does not replace the official exam.|Unabhängiges Training. Ersetzt nicht die amtliche Prüfung.')+'</small></div>'+
   '<div class="eduBtns noPrint">'+btn(t('Imprimer|Print|Drucken'),()=>print(),'primary')+'</div>',3)
  const input=document.getElementById('certName')
  input.oninput=()=>{data.name=input.value;save()}
 }
 function cold(){
  stop()
  const pool=allQuestions(),started=pool.filter(q=>rooms.some(r=>r===q.room&&solved(r)))
  const base=started.length>=5?started:pool.filter(q=>pathOf(q.room).id==='A')
  const set=[...base].sort(()=>Math.random()-.5).slice(0,5)
  let i=0,right=0,left=30
  function ask(){
   stop()
   const q=set[i]
   shell('<div class="task coldCall">'+'<div class="eduMeta">'+btn('‹ '+t('Abandonner|Quit|Abbrechen'),home,'back')+eyebrow(t('Appel à froid|Cold call|Kaltstart')+' · '+(i+1)+' / '+set.length)+'</div>'+
    '<div class="coldTimer"><b id="coldLeft">'+left+'</b> s</div><h2>'+t(q.q)+'</h2>'+eyebrow(t(q.room.title))+
    '<div class="qLine"><input id="coldInput" class="qInput" autocomplete="off" spellcheck="false" placeholder="'+t('Format|Answer format|Format')+' : '+mask(shown(q))+unit(q)+'">'+btn(t('Valider|Submit|Senden'),()=>answer(document.getElementById('coldInput').value),'primary')+'</div>'+
    msg('Comme en amphi : réponds vite, sans notes. 10 XP par bonne réponse.|Like in a lecture hall: answer fast, no notes. 10 XP per correct answer.|Wie im Hörsaal: schnell und ohne Notizen antworten. 10 XP pro richtige Antwort.')+'</div>',3)
   const input=document.getElementById('coldInput')
   input.focus()
   input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();answer(input.value)}}
   timer=setInterval(()=>{
    left--
    const out=document.getElementById('coldLeft')
    if(!out)return stop()
    out.textContent=left
    if(left<=0)answer('')
   },1000)
  }
  function answer(value){
   stop()
   const q=set[i],ok=check(q,value)
   if(ok){right++;data.cold++;mark();save()}
   shell('<div class="task coldCall">'+eyebrow(t('Appel à froid|Cold call|Kaltstart')+' · '+(i+1)+' / '+set.length)+'<h2>'+(ok?'✓ '+t('Bonne réponse|Correct|Richtig'):t('Réponse attendue|Expected answer|Erwartete Antwort'))+'</h2>'+
    '<p class="qAnswer">'+esc(shown(q))+unit(q)+'</p>'+msg(q.h)+'<div class="eduBtns">'+btn(i+1<set.length?t('Question suivante|Next question|Nächste Frage')+' →':t('Bilan|Results|Ergebnis'),()=>{i++;left=30;if(i<set.length)ask();else end()},'primary')+btn(t('Ouvrir la room|Open room|Room öffnen'),()=>room(q.room))+'</div></div>',3)
  }
  function end(){
   shell('<div class="task coldCall">'+eyebrow(t('Appel à froid|Cold call|Kaltstart'))+'<h1>'+right+' / '+set.length+'</h1>'+msg(right===set.length?'Sans faute. Tu peux passer au parcours suivant.|Flawless. Move on to the next path.|Fehlerfrei. Weiter zum nächsten Lernpfad.':'Reprends les rooms concernées puis réessaie.|Revisit the rooms involved, then try again.|Wiederhole die betroffenen Rooms und versuche es erneut.')+
    '<div class="eduBtns">'+btn(t('Recommencer|Again|Nochmal'),cold,'primary')+btn(t('Tous les parcours|All paths|Alle Lernpfade'),home)+'</div></div>',3)
  }
  ask()
 }
 function stats(){
  return {xp:xp(),rank:rank().name,rooms:rooms.filter(roomDone).length,total:rooms.length,streak:streak()}
 }
 return {home,room,stats,stop}
}
