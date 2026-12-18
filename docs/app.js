import {setupKeyboard} from './keyboard.js'
import {assessment,objectives} from './assessment.js'
import {mountTheory} from './academy.js'
const driving=assessment((()=>{try{return localStorage}catch{}})(),catalog.length)
const uiText=str=>str.split('|')[({fr:0,en:1,de:2})[document.documentElement.lang]||0]
const goal=n=>uiText(objectives[n-1]||catalog[n-1].goal)
import {tr,localize,installLanguages} from './language.js'
import {guides,inputs} from './lessons.js'
import {tutorSheet} from './demonstration.js'
import {atlasLoad} from './ortho.js'
import {altitude,gradient} from './terrain.js'
import {moods,atmosphere} from './weather.js'
import {fleet,issue} from './fleet.js'
import {places,navigation} from './stadt.js'
import {catalog,stages,prepare,evaluate,num} from './course.js'
import {brief} from './drives.js'
import {drawMap} from './map.js'
import {Car,lessons,clamp,stops} from './sim.js'
import {initView} from './view.js'
import {instruments,previewCabin} from './cockpit.js'
import {Engine} from './audio.js'
const $=id=>document.getElementById(id)
const icons={
 key:'<circle cx="7.5" cy="8" r="5.6"/><path d="M11.5 12 21 21m-3-3 3-3m-6 0 2-2"/><circle cx="6.3" cy="6.8" r=".75"/>',
 starter:'<path d="M3 8h4l2-2h6l3 3v2l3-1v9l-3-1h-8l-3-3H3zM1 10v5M9 3h6m-3 0v3"/><path d="M13 9l-2 4h3l-2 3" stroke-width="1.25"/>',
 school:'<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14"/>',
 route:'<path d="M6 20h11a4 4 0 0 0 0-8H7a4 4 0 0 1 0-8h8"/><circle cx="18" cy="4" r="2.5"/><circle cx="4" cy="20" r="2"/>',
 garage:'<path d="M2 14l1-3 3-6h12l3 6 1 3v5h-3v-2H5v2H2zM3 11h18M6 14h2m8 0h2"/>',
 camera:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M8 6l1-2h6l1 2"/><circle cx="12" cy="13" r="4"/>',
 audio:'<path d="M11 4L5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 010 8M18 5a10 10 0 010 14"/>',
 mute:'<path d="M11 4L5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6l-6 6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 116 0c0 2-3 2-3 4m0 3.5v.1"/>',
 reset:'<path d="M3.5 10a8.6 8.6 0 118 10.5A8.3 8.3 0 014 16M3 4v6h6"/>',
 pause:'<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>',
 more:'<path d="M6 9l6 6 6-6"/>',
 parking:'<circle cx="12" cy="12" r="7"/><path d="M4.2 4.7a11 11 0 000 14.6M19.8 4.7a11 11 0 010 14.6M10.5 15.5v-7H13a2.1 2.1 0 010 4.2h-2.5"/>',
 power:'<path d="M12 2.5v10M6.5 5.2a9 9 0 1011 0"/>',
 blink:'<path d="M3 12l8-7v4h10v6H11v4z" fill="currentColor" stroke-width="1"/>',
 beam:'<path d="M10 6c-3.5 0-5 2.7-5 6s1.5 6 5 6c1.4 0 2-1 2-6s-.6-6-2-6z"/><path d="M15 8h6M15 12h6M15 16h6"/>',
 hazard:'<path d="M12 4l9 15H3z"/><path d="M12 9.5l4.2 7H7.8z"/>',
 horn:'<path d="M4 10v4h3l7 4V6l-7 4z"/><path d="M17.5 9a4 4 0 010 6"/>',
 wiper:'<path d="M3.5 17a10 10 0 0117 0"/><path d="M12 17l5-8"/>',
 left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',
}
const icon=id=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.icon)))
const sound=new Engine(),modal=$('modal'),box=$('box'),keys=new Set,coarse=matchMedia('(pointer:coarse)').matches
let pausedClutch=false, c=new Car,mode=0,look=0,steer=0,reverseAuto=false,paused=false,view,held=false,helping=false,hasBite=false

const touch={gas:0,brake:0,clutch:0,left:0,right:0}
const slots=[...document.querySelectorAll('[data-g]')]
const short=(label)=>'<kbd>'+label+'</kbd>'
slots.forEach((b,i)=>{
 b.style.left=(i===7?50:13.33+36.67*(i%3))+'%'
 b.style.top=(i>5?50:i>2?81.5:18.5)+'%'
 b.setAttribute('aria-label',i===7?'Point mort (N)':i===6?'Marche arrière (R)':'Rapport '+b.dataset.g)
 b.onclick=()=>shift(+b.dataset.g)
})
installLanguages($('language'),[$('home'),$('game'),$('bootError')])
const keyboard=setupKeyboard($('keyboard'))
const keyOf=e=>keyboard.read(e)
const add=(id,f)=>$(id).onclick=f
function note(t,sec=1.6){c.notify(t,sec)}
function clutchDown(){return keys.has('e')||touch.clutch>.89}
function shift(n){
 if(paused)return
 // A tap on the gear may coincide with the start of the clutch stroke.
 if(n!==c.gear&&clutchDown()&&c.clutch<.87){c.pending=n;return}
 const old=c.gear;c.shift(n)
 if(c.grind>0)sound.beep(93,.33,.23,'sawtooth',320)
 if(old!==c.gear){
  sound.beep(172,.14,.33,'triangle',43)
  if(c.gear===-1&&c.i===4&&mode===0){setMode(3);reverseAuto=true}
  else if(c.gear!==-1&&reverseAuto){setMode(0);reverseAuto=false}
 }
}
function contact(){
 if(paused)return
 const prev=c.ignition;c.contact()
 if(prev!==c.ignition)sound.beep(c.ignition?840:455,.05,.14,'triangle',180)
 hud()
}
function motor(){
 if(paused)return
 if(c.ignition&&!c.run&&clutchDown()&&c.clutch<.9){c.pendingStarter=true;return}
 c.motor();hud()
}
function brake(){c.park();sound.beep(244,.12,.17,'triangle',70)}
function blink(dir){c.blink=c.blink===dir?0:dir;c.turn=0}
function hazard(){c.hazard=!c.hazard;note(c.hazard?'Feux de détresse allumés':'Feux de détresse éteints',1.2)}
function beams(){c.lamps=((c.lamps||0)+1)%4;note(['Feux automatiques','Feux de croisement','Feux de route','Feux éteints'][c.lamps],1.4)}
function wipe(){c.wiper=((c.wiper||0)+1)%3;note(['Essuie-glaces automatiques','Essuie-glaces en marche','Essuie-glaces arrêtés'][c.wiper],1.4)}
function honk(on){c.horn=on}
function setMode(m){mode=m;$('game').dataset.mode=m}
function camera(){
 reverseAuto=false;setMode((mode+1)%4)
 note(['Vue conducteur','Vue extérieure','Vue capot','Vue arrière'][mode],1.2)
}
function audio(){
 sound.enabled=!sound.enabled
 if(sound.enabled)sound.init()
 $('audio').innerHTML=icon(sound.enabled?'audio':'mute')
 note(sound.enabled?'Son activé':'Son désactivé',1)
}
function clear(){
 keys.clear();for(let key in touch)touch[key]=0
 held=false;steer=0;look=0;c.pending=null;c.pendingStarter=false
}
let sky=1,lessonSky=1
try{const k=localStorage.getItem('db-weather');if(k!==null&&moods[+k])sky=Number(k)}catch{}
const glass=atmosphere($('windshield'))
function season(n){
 sky=n
 try{localStorage.setItem('db-weather',String(n))}catch{}
 if(!home&&!c.lesson)applyWeather()
}
function applyWeather(){
 c.weather=c.lesson?catalog[c.lesson-1].rules?.sky??lessonSky:sky
 $('game').dataset.light=c.weather
}
function conditions(){
 dialog('Météo et lumière','<p>Tu peux modifier les conditions sans quitter la route.</p>',
 [...moods.map((v,j)=>['<span>'+v+(sky===j?' ✓':'')+'</span>',()=>{season(j);resume()},'secondary']),['Retour',pause,'secondary']])
}
let home=true,vehicle=fleet[0],track=0,mapTick=0
try{vehicle=fleet[Number(localStorage.getItem('bb-auto'))]||fleet[0]}catch{}
function labelCar(){
 $('currentAuto').innerHTML='<i style="background:'+vehicle.color+'"></i>'+vehicle.title
 $('selectedModel').textContent=vehicle.name
 $('count').textContent=driving.solo.size+' / '+catalog.length
}
function welcome(){
 tutorialKey=null
 modal.close();clear();home=true;paused=true;pausedClutch=false
 document.body.classList.add('home');$('game').inert=true;labelCar();sound.update(c,true)
}
function resume(){
 tutorialKey=null
 if(home)return welcome()
 if(c.error||c.done)return end()
 modal.close();paused=false;helping=false
 if(pausedClutch){held=true;touch.clutch=1;note('Embrayage maintenu. Touche-le pour le relâcher.')}
 pausedClutch=false
}
function reset(i=c.i,n=c.lesson||0,spawn=c.startIndex||0,solo=arguments.length===0&&c.independent){
 clear();c=new Car(i,vehicle,spawn);prepare(c,n);driving.start(c,solo);applyWeather();setMode(0);reverseAuto=false
 modal.close();home=false;document.body.classList.remove('home');$('game').inert=false
 $('game').classList.toggle('urban',i===6);$('game').classList.toggle('survey',!!c.real);paused=helping=pausedClutch=false
 lastAdvice='';lastFeedback='';$('feedback').textContent='';dtBank=0;mapTick=0
 $('lessonId').textContent=tr(n?'LEÇON '+num(n)+' / '+catalog.length:i===5?'LIBRE   /   RIVIERA':'LIBRE   /   DARMSTADT')
 $('lesson').textContent=tr(n?catalog[n-1].name:vehicle.title)
 phaseLabel()
 slots.forEach(b=>b.disabled=Number(b.dataset.g)>vehicle.max)
 lastTime=performance.now();hud()
}
const tips=[
 'Mets le contact. Débraye à fond, actionne le démarreur puis passe la première avec le 1 en haut à gauche du levier. Desserre le frein à main, accélère doucement, puis relâche progressivement l’embrayage.',
 'La voiture roule en première. Vers 20 km/h, lève le pied, débraye à fond et passe la deuxième. Relâche progressivement l’embrayage en reprenant les gaz.',
 'Commence par lever le pied. Dose le frein pour immobiliser la voiture avant la bande blanche et débraye avant que le moteur ne cale. Reste sur le frein et passe au point mort.',
 'Garde le frein à main serré pendant que tu trouves le point de patinage. La pédale marque une pause au repère jaune dans cet exercice. Desserre le frein à main et garde les gaz.',
 'À l’arrêt, débraye et touche R. La caméra arrière s’active. Laisse la voiture reculer au ralenti, puis débraye et freine au milieu de la place. Passe au point mort et serre le frein à main.',
 'Tu arrives en troisième. Ralentis, enfonce l’embrayage et sélectionne la deuxième. Remonte doucement la pédale pour limiter les à-coups.',
 'Tu commences en deuxième à 25 km/h. Dose les gaz par petites pressions et regarde au loin. Seuls les mètres dans la bonne plage de vitesse sont comptés.',
 'La voiture roule déjà. Maintiens l’allure. Quand le signal apparaît, appuie à fond sur le frein et l’embrayage. Dans cette leçon, une pression sur le frein commande le freinage maximal.',
 'Tu arrives au rouge en deuxième. Arrête-toi à moins de 4 m de la ligne. Prépare la première et attends que le feu passe au vert avant de repartir.',
 'La voiture roule en deuxième. Active le clignotant droit avant le feu, contrôle la rue et tourne doucement. Termine dans la voie de droite.',
 'Active le clignotant gauche, vérifie la voie opposée et laisse passer les véhicules en face. Termine à droite du marquage de la rue transversale.',
 'Tu commences dans la voie de droite. Regarde le rétroviseur et contrôle à gauche avec W ou en glissant le doigt vers la droite sur le pare-brise. Signale puis change de voie quand elle est libre.',
 'Tu roules déjà sur la bretelle. Prends de la vitesse, regarde à gauche avec W ou en glissant vers la droite sur le pare-brise. Signale, laisse passer le trafic et rejoins la voie à plus de 55 km/h.',
 'Tu arrives à 80 km/h. Clignotant droit, ralentissement et rétrogradage. Suis la voie de droite qui se rétrécit vers le centre. Termine à 50 km/h ou moins.',
 'Démarre en ville et va tout droit sur la Rheinstraße. Observe les feux et les limitations. Avant de rejoindre l’A5, vérifie à gauche avec W ou un glissement vers la droite, puis signale. L’objectif du jeu est de rejoindre la voie principale à plus de 55 km/h. Trois fautes, un feu rouge franchi, un contresens ou un choc interrompent l’essai.',
 'Mets le contact et démarre. Passe la première, active le clignotant gauche et regarde par-dessus l’épaule avec W avant de desserrer le frein à main. Rejoins la voie de droite et atteins 15 km/h.',
 'Tu roules en deuxième dans une zone 30. Reste sous 30 km/h, immobilise la voiture avant la ligne du Stop, regarde à gauche avec W et à droite avec X, puis traverse tout droit.',
 'Tu roules à 30 km/h. Clignotant droit avec F, contrôle de l’angle mort droit avec X, puis rapproche-toi du trottoir. Arrête-toi avant les 5 derniers mètres du carrefour, passe au point mort et serre le frein à main.',
 'Tu suis une voiture sur l’A5. Garde au moins la moitié du compteur en mètres, soit 45 m à 90 km/h. Quand elle freine, lève le pied tôt. Reste dans la voie de droite.',
 'Le moteur tourne au point mort. Passe la première, desserre le frein à main et monte les rapports vers 2 000 tr/min. Sans débrayer, ne dépasse jamais 2 800 tr/min. Termine en quatrième entre 45 et 65 km/h.'
]
let tutorialKey=null
function lesson(n,step=0,replay=false){
 if(replay)assist()
 const data=catalog[n-1],list=guides[n-1],keys=list[step][3]
 const content=tutorSheet(n,step,vehicle,lessonSky,coarse,replay,matchMedia('(prefers-reduced-motion: reduce)').matches)
 dialog(data.name,content,[],true,'TUTORIEL  /  LEÇON '+num(n)+' SUR '+catalog.length)
 modal.className='tutorial'
 const ui=q=>box.querySelector(q),go=j=>lesson(n,j,replay)
 const exit=()=>replay?pause():menu()
 const run=()=>{if(step===list.length-1)driving.tutorial(n);tutorialKey=closeGarage=null;replay?resume():reset(data.world,n,data.spawn||0)}
 const next=()=>step+1<list.length?go(step+1):run()
 const back=()=>step?go(step-1):exit()
 closeGarage=exit
 ui('[data-next]').onclick=next
 ui('[data-prev]').onclick=back
 if(step+1<list.length)ui('[data-skip]').onclick=run
 if(!replay){
  ui('[data-car]').onclick=()=>garage(()=>go(step))
  ui('[data-sky]').onclick=()=>{lessonSky=1-lessonSky;go(step)}
 }
 let index=0
 const keysUI=[...keys].map((k,j)=>ui('[data-try="'+j+'"]'))
 function drill(k,slot){
  if(!keys.length)return
  const txt=ui('.trialNote')
  if(index===keys.length){
   for(const b of keysUI)b.classList.remove('done')
   index=0
  }
  if(k!==keys[index]||slot!==undefined&&slot!==index){
   txt.textContent=keyboard.label(tr('Commande attendue · '+inputs[keys[index]][1]+' ('+inputs[keys[index]][0]+').'))
   return
  }
  keysUI[index++].classList.add('done')
  txt.textContent=tr(index===keys.length?'Bien joué ! Essaie à nouveau ou continue.':'À toi de jouer · '+inputs[keys[index]][1])
 }
 keysUI.forEach((b,j)=>b.onclick=()=>drill(keys[j],j))
 tutorialKey=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  let k=keyOf(e)
  if(k==='arrowright'||k==='arrowleft'){
   e.preventDefault();if(!e.repeat)(k==='arrowright'?next:back)();return
  }
  if(k===' '&&!keys.includes(k))return
  if(Object.prototype.hasOwnProperty.call(inputs,k)){e.preventDefault();if(!e.repeat)drill(k)}
 }
 ui('[data-next]').focus?.({preventScroll:true})
}
let closeGarage=null
function dialog(title,content,actions=[],close=true,tag='D.B. COOPER  /  FÜHRERSCHEIN'){
 if(!paused){pausedClutch=clutchDown();paused=true;clear();sound.update(c,true)}
 tutorialKey=closeGarage=null;box.replaceChildren();modal.className=''
 const h=document.createElement('div')
 h.innerHTML='<div class="eyebrow">'+tag+'</div><h2>'+title+'</h2>'+content;box.append(h)
 if(close){
  const b=document.createElement('button');b.setAttribute('aria-label','Fermer');b.className='close';b.textContent='×';b.onclick=()=>closeGarage?closeGarage():resume();box.append(b)
 }
 actions.forEach(([label,action,style],i)=>{
  let b=document.createElement('button');b.className=style||(i?'secondary':'primary');b.innerHTML=label;b.onclick=action;box.append(b)
 })
 localize(box);keyboard.annotate(box)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function about(){
 dialog('D.B. Cooper Führerschein','<div class="heroSmall"><img class="crest" src="./logo.webp" alt="DB"></div><p><strong>Created by Christ Bowel</strong></p><p>Une école de conduite virtuelle. Progresse à travers 20 exercices, choisis ton véhicule ou explore Darmstadt et la Riviera à ton rythme.</p><p>Le circuit d’école est condensé. À Darmstadt, le terrain suit les relevés laser du Land de Hesse. Les rues sont adaptées du plan OpenStreetMap. Les murs et les toits viennent du modèle LoD2, avec des compléments simplifiés. Les façades, les monuments, les pentes des ouvrages routiers et la signalisation sont reconstitués. Les silhouettes, les sons et les réglages mécaniques sont des interprétations simplifiées des véhicules.</p><p class="note">Simulation pédagogique indépendante, sans affiliation avec les constructeurs. Le jeu et son examen blanc ne remplacent ni une formation en auto-école ni un examen officiel.</p><p class="note">Moteur 3D Three.js · Ciels de jour et de pluie Poly Haven · Routes et enrobé créés dans Blender · Barlow · Ciel doré, logo, couverture, garage, volants, circulation, végétation, devantures et mobilier illustrés par IA.</p><p class="note">Relief DGM1, bâtiments LoD2 et orthophotos DOP20, <a href="https://hvbg.hessen.de/open-data" target="_blank" rel="noopener">HVBG · Hesse</a>. Données reprojetées, filtrées et simplifiées. Façades historiques illustrées par IA. Plan © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">contributeurs OpenStreetMap</a>. <a href="./darmstadt-data.js" download>Base adaptée</a> sous licence <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a>.</p>',[['Retour',resume]])
}
function instructions(){
 assist()
 dialog(catalog[c.lesson-1].name,'<p>'+(tips[c.lesson-1]||brief(c.lesson,catalog[c.lesson-1]))+'</p>',[['Reprendre',resume],['Revoir le tutoriel',()=>lesson(c.lesson,0,true)],['Recommencer',()=>reset()]])
}
function phaseLabel(){
 $('game').classList.toggle('solo',!!c.independent)
 if(c.lesson)$('lessonId').textContent=(c.independent?uiText('AUTONOME|SOLO|ALLEIN'):uiText('ASSISTÉE|GUIDED|GEFÜHRT'))+' · '+num(c.lesson)+' / '+catalog.length
}
function assist(){
 if(!home&&c.independent){driving.assist(c);phaseLabel();lastAdvice='';hud()}
}
function challenge(n){
 const run=solo=>()=>reset(catalog[n-1].world,n,catalog[n-1].spawn||0,solo)
 dialog(catalog[n-1].name,'<p>'+goal(n)+'</p><p class="note">'+uiText('Seule une réussite sans aide valide la leçon. Consulter une aide remet la conduite en mode assisté.|Only an unaided pass counts. Opening help returns you to guided driving.|Nur eine Fahrt ohne Hilfe zählt. Hilfe schaltet zurück zur geführten Fahrt.')+'</p>',
 [[uiText('Commencer l’épreuve autonome|Start solo test|Prüfung ohne Hilfe starten'),run(true)],[uiText('Conduite assistée|Guided drive|Geführte Fahrt'),run(false)],['Revoir le tutoriel',()=>lesson(n)],['Toutes les leçons',menu]],true,uiText('MISSION AUTONOME|SOLO MISSION|SELBSTSTÄNDIGE FAHRT'))
 closeGarage=menu
}
function pause(){

 dialog('Pause',(c.independent?'<p class="note">'+uiText('Le tutoriel, les consignes ou l’aide repassent la conduite en mode assisté.|Tutorial, tips or help will switch to guided driving.|Einführung, Tipps oder Hilfe wechseln zur geführten Fahrt.')+'</p>':'')+'<p>'+vehicle.title+' · '+Math.round(c.dist)+' m · '+Math.floor(c.time-c.begin)+' s</p><p class="note">Embrayage · '+(c.heat>155?'en surchauffe':c.heat>95?'chaud':'normal')+' · Usure simulée '+c.wear.toFixed(1)+' %</p>',[
  ['Reprendre',resume],...(c.lesson?[['Revoir le tutoriel',()=>lesson(c.lesson,0,true)],['Consignes de la leçon',instructions]]:[]),['Garage · '+vehicle.name,garage],...(!c.lesson?[['Météo · '+moods[sky],conditions]]:[]),['Recommencer',()=>reset()],['Toutes les leçons',menu],['Conduite libre',roam],['Commandes et réglages',help],['À propos',about],['Accueil',welcome]
 ])
}
function menu(){
 dialog('Leçons de conduite','<p class="note">'+driving.solo.size+' / '+catalog.length+' réussies · '+vehicle.title+'</p>')
 let prev=-1
 catalog.forEach(({name,task,stage},i)=>{
  if(prev!==stage){const h=document.createElement('h3');h.className='smallhead';h.textContent=tr(stages[stage]);box.append(h);prev=stage}
  const b=document.createElement('button');b.className='item'
  b.innerHTML='<span>'+num(i+1)+'</span><div><b>'+name+(driving.solo.has(i+1)?' ✓':'')+'</b><small>'+task+'</small></div>'
  localize(b)
  const badge=document.createElement('small');badge.className='driveState'
  badge.textContent=driving.solo.has(i+1)?uiText('✓ Autonome validée|✓ Solo passed|✓ Alleinfahrt bestanden'):driving.guided.has(i+1)?uiText('✓ Assistée · Passer en autonomie|✓ Guided · Try solo|✓ Geführt · Jetzt allein'):driving.seen.has(i+1)?uiText('✓ Tutoriel · Conduite assistée|✓ Tutorial · Guided drive|✓ Einführung · Geführte Fahrt'):uiText('01 Tutoriel   /   02 Assistée   /   03 Autonome|01 Tutorial   /   02 Guided   /   03 Solo|01 Einführung   /   02 Geführt   /   03 Allein')
  b.querySelector('div').append(badge)
  b.onclick=()=>driving.guided.has(i+1)?challenge(i+1):lesson(i+1);box.append(b)
 })
 const f=document.createElement('button');f.className='secondary';f.textContent='Conduite libre';f.onclick=roam;localize(f);box.append(f)
}
function postcard(){
 vehicle=fleet[10];labelCar()
 try{localStorage.setItem('bb-auto','10')}catch{}
 season(1);reset(6,0,7);c.postcard=true;setMode(1);hud()
}
function roam(){
 const entry=(i,k)=>['<span>0'+k+'</span><div><b>'+places[i].name+' · '+Math.round(altitude(places[i].x,places[i].z))+' m</b><small>'+places[i].desc+'</small></div>',()=>reset(6,0,i),'item']
 dialog('Conduite libre','<p>'+vehicle.title+' · '+vehicle.max+' rapports</p><div class="climates" aria-label="Météo et lumière">'+moods.map((v,i)=>'<button data-weather="'+i+'" aria-pressed="'+(i===sky)+'" class="skyPick">'+v+'</button>').join('')+'</div><h3 class="smallhead">Darmstadt · Plan de la ville</h3><p class="note">Suis la ligne jaune jusqu’à l’A5 ou explore les rues alentour. Les hauteurs indiquent l’altitude du départ. Relief et bâti HVBG adaptés · © contributeurs OpenStreetMap</p>',[
  ['<strong>Comme sur la couverture</strong><small>Porsche 911 · Mathildenhöhe · Heure dorée</small>',postcard,'postcard'],
  ['<strong>Darmstadt après la pluie</strong><small>Luisenplatz · '+vehicle.title+' · Chaussée humide · vue extérieure</small>',()=>{season(3);reset(6,0,9);c.postcard=true;setMode(1);hud()},'postcard evening'],
  ...[3,7,8,9,4,5,6].map((i,n)=>entry(i,n+1)),
  ['Changer de véhicule',()=>garage(roam),'secondary'],
  ['Circuit d’école · Darmstadt',training,'secondary'],
  ['Riviera · boucle côtière',()=>reset(5,0,0),'secondary']
 ])
 const skies=document.querySelectorAll('[data-weather]')
 for(let b of skies)b.onclick=()=>{
  season(Number(b.dataset.weather))
  for(let o of skies)o.setAttribute('aria-pressed',String(o===b))
 }
}
function training(){
 dialog('Circuit d’école','<p class="note">La boucle autoroutière du circuit condensé revient en ville.</p>',[
  ...places.slice(0,3).map(({name,desc},i)=>['<span>0'+(i+1)+'</span><div><b>'+name+'</b><small>'+desc+'</small></div>',()=>reset(6,0,i),'item']),
  ['Autres départs',roam,'secondary']
 ])
}
function garage(back){
 dialog('Garage','<div class="garageGrid"></div><div class="garageFoot"><canvas id="sample" aria-label="Aperçu de l’habitacle"></canvas><div aria-live="polite"></div><button class="primary" id="choose"></button></div>',[],true,'D.B. COOPER   /   12 VÉHICULES')
 modal.className='wide'
 const area=box.querySelector('.garageGrid'),details=box.querySelector('.garageFoot div')
 function sync(){
  const v=vehicle
  for(const [j,button] of [...area.children].entries()){
   button.classList.toggle('active',j===v.id);button.setAttribute('aria-pressed',String(j===v.id))
  }
  details.innerHTML='<small class="confirmed">SÉLECTIONNÉE</small><strong>'+v.title+'</strong><small>'+v.body+' · '+v.max+' rapports · '+v.cyl+' cyl.</small>'
  previewCabin($('sample'),v)
  localize(details)
  $('choose').textContent=tr(typeof back==='function'?'Continuer':home?'Terminé':'Reprendre')
 }
 function select(v){
  vehicle=v
  try{localStorage.setItem('bb-auto',String(v.id))}catch{}
  labelCar()
  if(!home&&c.car!==v){
   c.car=v
   if(c.gear>v.max)c.gear=v.max
   if(!c.lesson)$('lesson').textContent=v.title
   slots.forEach(b=>b.disabled=Number(b.dataset.g)>v.max)
   if(c.run&&c.gear>0)c.rpm=clamp(Math.abs(c.v)*[0,3.54,1.98,1.32,.98,.79,.64][c.gear]*v.final*30/(.31*Math.PI),840,v.line)
   setMode(0);note(v.title,1.6);hud()
  }
  sync()
 }
 fleet.forEach(v=>{
  const b=document.createElement('button');b.className='veh'
  b.innerHTML='<span class="picture" style="--pos:'+v.id%3*50+'% '+Math.floor(v.id/3)*100/3+'%"></span><small>'+v.make+'</small><b>'+v.name+'</b>'
  b.onclick=()=>select(v);area.append(b)
 })
 sync()
 closeGarage=$('choose').onclick=()=>{
  closeGarage=null
  if(typeof back==='function')return back()
  if(home)return welcome()
  resume()
 }
}
function mapView(local=true){
 if(c.i!==6)return
 dialog('Darmstadt','<canvas id="cityMap" class="mapBig" width="920" height="440"></canvas><p>La flèche blanche indique ta position. '+(c.real?(c.route?'La ligne bleue trace ton itinéraire, le point rouge marque l’arrivée. ':'La ligne jaune rejoint l’A5 depuis le centre. ')+'Altitude · '+Math.round(altitude(c.x,c.z))+' m · Pente '+(gradient(c.x,c.z,c.a)>=0?'+':'')+(gradient(c.x,c.z,c.a)*100).toFixed(1).replace('.',',')+' %. Orthophoto HVBG adaptée · © contributeurs OpenStreetMap':'La voie jaune relie la Rheinstraße à l’autoroute, puis revient en ville.')+'</p><p class="note">Tracé adapté au jeu · '+c.street.name+' · '+Math.round(c.dist)+' m parcourus</p>',[['Reprendre',resume],[local?'Voir toute la ville':'Zoom sur le quartier',()=>mapView(!local)],['Choisir un nouveau départ',roam]])
 const map=$('cityMap')
 map.localView=!!local
 drawMap(map,c,true)
 if(c.real){
  const img=atlasLoad()
  if(!img.width&&img.addEventListener)img.addEventListener('load',()=>{if(map.isConnected)drawMap(map,c,true)},{once:true})
 }
}
function end(){
 const n=c.lesson,success=driving.finish(c)
 if(n&&success&&!c.independent){
  labelCar()
  dialog(uiText('Conduite assistée réussie|Guided drive complete|Geführte Fahrt geschafft'),'<p>'+uiText('Refais la même mission sans aide pour valider la leçon.|Repeat the mission without help to pass the lesson.|Wiederhole die Aufgabe ohne Hilfe, um die Fahrstunde zu bestehen.')+'</p><p class="note">'+goal(n)+'</p>',
   [[uiText('Commencer l’épreuve autonome|Start solo test|Prüfung ohne Hilfe starten'),()=>reset(catalog[n-1].world,n,catalog[n-1].spawn||0,true)],[uiText('Rejouer avec aide|Retry with help|Mit Hilfe wiederholen'),()=>reset()],['Toutes les leçons',menu],['Accueil',welcome]],false,'02 / 03 · '+tr(catalog[n-1].name))
  return
 }
 const stats='<p class="status">'+Math.round(c.dist)+' m · '+Math.floor(c.time-c.begin)+' s · '+c.stalls+' calage(s) · '+c.faults+' faute(s) · '+c.jolts+' '+uiText('à-coup(s)|jolt(s)|Ruckler')+'</p>'
 if(n&&c.independent&&!success){
  dialog(uiText('Épreuve à refaire|Try the solo test again|Alleinfahrt wiederholen'),'<p>'+(c.error||goal(n))+'</p>'+stats,[
   [uiText('Réessayer sans aide|Retry solo|Ohne Hilfe wiederholen'),()=>reset()],
   [uiText('Conduite assistée|Guided drive|Geführte Fahrt'),()=>reset(catalog[n-1].world,n,catalog[n-1].spawn||0,false)],
   ['Revoir le tutoriel',()=>lesson(n)],['Toutes les leçons',menu],['Accueil',welcome]],false,'03 / 03 · '+tr(catalog[n-1].name))
  return
 }
 if(success)labelCar()
 const feedback=['Tu as coordonné l’embrayage et les gaz sur les 20 premiers mètres.','La deuxième est engagée et ta vitesse est stable.','Tu as immobilisé la voiture avant la ligne et engagé le point mort.','Tu as franchi la pente sans reculer de plus de 50 cm.','Tu as garé la voiture en marche arrière et serré le frein à main.','Deuxième engagée et allure stabilisée.','Tu as tenu ta voie sur 70 mètres.','Tu as réagi au signal et immobilisé la voiture.','Arrêt au rouge et départ au vert réussis.','Tu as annoncé et effectué le virage à droite.','Tu as annoncé et effectué le virage à gauche.','Contrôle et changement de voie réussis.','Tu as rejoint la voie principale en contrôlant ton insertion.','Tu as réduit ta vitesse avant le retour en ville.','Tu as terminé le trajet entre le centre-ville et l’autoroute.','Départ signalé, contrôle de l’angle mort et insertion réussis.','Zone 30 respectée, arrêt complet au Stop et contrôle des deux côtés.','Arrêt signalé le long du trottoir, voiture sécurisée.','Distance de sécurité tenue, même quand la voiture de devant a freiné.','Rapports passés tôt, régime modéré et allure stable en quatrième.']
 dialog(success?n===15?'Examen blanc réussi':'Leçon réussie':'Nouvel essai','<p>'+(success?feedback[n-1]||'Parcours terminé et voiture garée.':c.error)+'</p>'+stats+'<p class="note">'+(c.m.extra||'')+' Usure simulée de l’embrayage · '+c.wear.toFixed(1)+' %</p>',[
  ...(success?[[n===catalog.length?'Conduite libre':'Leçon suivante',()=>n===catalog.length?roam():lesson(n+1)]]:[]),['Recommencer',()=>reset()],...(!success&&n?[['Revoir le tutoriel',()=>lesson(n)]]:[]),['Choisir une leçon',menu],['Accueil',welcome]
 ],false,tr(n?catalog[n-1].name:lessons[c.i][0]).toUpperCase())
}
function help(){
 assist()
 helping=true
 const rows=[['G','Garage'],['W / X','Regard à gauche / à droite'],['M','Mettre ou couper le contact'],['E','Pédale d’embrayage (maintenir)'],['B','Actionner le démarreur'],['1 à 6 · N · R','Rapport · point mort · marche arrière'],['Espace','Frein de stationnement (frein à main)'],['Z ou ↑','Pédale d’accélérateur'],['S ou ↓','Pédale de frein'],['Q / D · ← / →','Volant · braquer à gauche / à droite'],['A / F','Clignotants gauche / droit'],['V','Feux de détresse'],['L','Feux : automatiques, croisement, route, éteints'],['K','Klaxon (maintenir)'],['P','Essuie-glaces : automatiques, marche, arrêt'],['C','Changer de caméra'],['Maj','Accélérer à fond / embrayer vite'],['Ctrl','Relâcher très lentement'],['T · Échap','Recommencer · pause']]
 let list=rows.map(([key,label])=>'<div class="row">'+label+short(key)+'</div>').join('')
 dialog('Commandes','<p><b>Contact</b> allume le combiné d’instruments. Enfonce l’embrayage à fond et touche <b>Démarreur</b>. Garde l’embrayage enfoncé jusqu’au ralenti. À l’arrêt, touche de nouveau <b>Contact</b> pour couper le moteur.</p><p>Au toucher, appuie une fois sur l’embrayage pour le garder enfoncé, puis une seconde fois pour le relâcher progressivement. Tu peux aussi faire glisser le doigt sur chaque pédale pour régler sa pression.</p><p>Le repère jaune indique le point de patinage. Tourne le volant en le faisant glisser ou utilise les deux boutons de direction.</p>'+list+'<p class="note">Sur ce circuit fictif, les vitesses de rotation et les distances sont indicatives. Ce jeu ne remplace ni les sensations des pédales ni les cours avec un enseignant de la conduite.</p><p class="note">D.B. Cooper Führerschein · Created by Christ Bowel · Three.js · Ciels de jour et de pluie par Poly Haven (CC0) · Routes créées dans Blender · Barlow.</p>',[
  ['Reprendre',resume],...(c.lesson?[['Revoir le tutoriel',()=>lesson(c.lesson,0,true)]]:[]),['Recommencer',()=>reset()],['Choisir une leçon',menu],
  ...(document.fullscreenEnabled?[[document.fullscreenElement?'Quitter le plein écran':'Plein écran',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}resume()}]]:[])
 ])
}
modal.oncancel=e=>{e.preventDefault();if(closeGarage)return closeGarage();if(home||!c.done&&!c.error)resume()}
for(let [id,fn] of Object.entries({study:menu,roam,showroom:garage,currentAuto:garage,about,garage,navmap:()=>mapView(true),exercises:menu,help,reset:()=>reset(),pause,camera,audio,contact,motor,parking:brake,blinkL:()=>blink(-1),blinkR:()=>blink(1),lamps:beams,hazard,wiper:wipe}))add(id,fn)
{const h=$('horn');h.onpointerdown=e=>{e.preventDefault();honk(true)};h.onpointerup=h.onpointerleave=h.onpointercancel=()=>honk(false)}
const commands={g:garage,m:contact,b:motor,' ':brake,n:()=>shift(0),r:()=>shift(-1),a:()=>blink(-1),f:()=>blink(1),l:beams,v:hazard,p:wipe,k:()=>honk(true),c:camera,t:()=>reset(),h:help,escape:pause,u:audio}
window.addEventListener('keydown',e=>{
 if(paused){if(tutorialKey)tutorialKey(e);return}
 if(e.metaKey||e.altKey||e.ctrlKey&&e.key!=='Control')return
 if(e.target.tagName==='BUTTON'&&e.key==='Enter')return
 const k=keyOf(e)
 if(!k)return
 if(k in commands||/^arrow/.test(k)||'eqzsd0123456'.includes(k))e.preventDefault()
 if(e.repeat)return
 sound.init();keys.add(k)
 if(k==='e'){touch.clutch=0;held=false}
 if(commands[k])commands[k]()
 else if(/^[0-6]$/.test(k))shift(+k)
})
window.addEventListener('keyup',e=>{const k=keyOf(e);keys.delete(k);if(k==='k')honk(false)})
window.addEventListener('pointerdown',()=>sound.init(),{passive:true})
function bind(el,down,move,release){
 let pointer=null
 el.onpointerdown=e=>{
  if(paused||pointer!==null)return
  e.preventDefault();pointer=e.pointerId;el.setPointerCapture(pointer);down(e)
 }
 el.onpointermove=e=>{if(pointer===e.pointerId&&!paused)move(e)}
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=e=>{
  if(e.pointerId===pointer){pointer=null;if(!paused)release(e)}
 }
}
for(let name of ['clutch','gas','brake']){
 const el=$(name);let startY,dragged,prev
 bind(el,e=>{
  startY=e.clientY;dragged=false;prev=held
  if(name==='clutch'){held=!prev;touch.clutch=held?1:0}
  else touch[name]=name==='gas'?.42:.62
 },e=>{
  if(Math.abs(e.clientY-startY)>5||dragged){
   dragged=true;const r=el.getBoundingClientRect()
   touch[name]=clamp((r.bottom-e.clientY)/r.height*1.35-.13)
  }
 },e=>{
  if(name!=='clutch')touch[name]=0
  else if(dragged||e.type==='pointercancel'){held=false;touch.clutch=0}
 })
 el.onclick=e=>{if(e.detail===0&&name==='clutch'){held=!held;touch.clutch=held?1:0}}
}
for(let name of ['left','right'])bind($(name),()=>touch[name]=1,()=>{},()=>touch[name]=0)
let start
bind($('wheel'),e=>start=e.clientX,e=>steer=clamp((e.clientX-start)/(innerWidth*.116),-1,1),()=>steer=0)
bind($('road'),e=>start=e.clientX,e=>look=clamp((e.clientX-start)*3/innerWidth,-1.47,1.47),()=>look=0)
function controls(){
 let full=keys.has('shift'),gas=(keys.has('z')||keys.has('arrowup'))?(full?1:.42):touch.gas
 if(c.i===4&&gas===.42)gas=.24
 if(gas===.42&&c.lesson&&c.lesson<8)gas*=Math.min(1.42,(c.car.mass/1280)/c.car.power)
 if(c.lesson===8&&touch.brake===.62)touch.brake=1
 const down=keys.has('e')?1:touch.clutch
 if(c.pending!=null){
  if(c.clutch>=.87){shift(c.pending);c.pending=null}
  else if(!clutchDown())c.pending=null
 }
 const l=keys.has('q')||keys.has('arrowleft')||touch.left,r=keys.has('d')||keys.has('arrowright')||touch.right
 const input={clutch:down,gas,brake:keys.has('s')||keys.has('arrowdown')?(full||c.lesson===8?1:.55):touch.brake,steer:steer||(r?1:0)-(l?1:0),drop:full,fine:keys.has('control'),full}
 // A training detent in hill practice gives time to operate the lever.
 if(!c.independent&&c.i===3&&c.hand&&c.gear===1&&c.clutch>=.467&&down===0&&!full&&gas)input.clutch=.47
 return input
}
function guidance(){
 const k=(key,name)=>coarse?'<b>'+name+'</b>':short(key)
 const clutch=k('E','l’embrayage'),gas=k('Z','l’accélérateur'),park=k('Espace','le frein à main')
 const v=Math.abs(c.v*3.6),hill=c.i===3,back=c.i===4
 if(c.lesson>5&&c.lesson!==15&&c.run)return [Math.floor(clamp(c.m.progress)*5),c.m.tip]
 if(c.i===6&&c.run&&(!c.hand&&c.v>1||c.gear>1||c.gear===-1)){
  if(c.lesson===15&&c.s>710&&c.s<1020&&!c.m.checked)return [4,'Insertion · Contrôle à gauche avec W ou glisse la vue vers la droite.']
  return [5,navigation(c)]
 }
 if(!c.run){
  if(!c.ignition)return [0,'Mets le <b>contact</b>'+(coarse?'.':' avec '+short('M')+'.')]
  if(c.crank)return [0,'Démarreur en action. Garde l’embrayage enfoncé.']
  if(c.clutch<.9)return [0,coarse?'Contact mis. Touche <b>Embrayage</b> pour débrayer à fond.':'Contact mis. Maintiens '+short('E')+' pour débrayer à fond.']
  return [0,'Actionne le <b>démarreur</b>'+(coarse?'.':' avec '+short('B')+'.')+' Garde l’embrayage enfoncé.']
 }
 if(c.i===5){
  const stop=stops.find(s=>s>c.s+2&&s<c.s+49)
  if(!c.hand&&stop)return [3,'Stop dans '+Math.ceil(stop-c.s-2)+' m. Marque l’arrêt avant la ligne.']
  if(Math.abs(c.v)>.4&&c.d<.82)return [4,'Reste bien sur ta voie, à droite.']
  if(v>31)return [4,'Ralentis pour revenir à 30 km/h.']
  if(v>16&&c.gear===1)return [4,'Relâche les gaz, débraye puis passe la deuxième.']
  if(v>4&&!c.hand)return [4,'Promenade des Pins · '+Math.floor(c.dist)+' m parcourus']
 }
 if(c.i===2){
  if(c.rev<=3&&v<.35){
   if(c.gear!==0)return [4,'Garde le frein, débraye et passe au point mort '+short('N')+'.']
   return [5,'Maintiens le frein à l’arrêt.']
  }
  if(v<.4&&c.rev>3&&c.gear!==1)return [2,'Débraye et passe la première pour te rapprocher.']
  if(c.rev<(c.v*c.v/10+.47*c.v+1.6)||c.brake>.05)return [3,'Débraye et freine avec '+k('S','le frein')+'. Ligne à '+Math.max(0,c.rev).toFixed(1)+' m.']
  return [2,'Ligne à '+Math.round(c.rev)+' m. '+(c.rev<16?'Prépare-toi à débrayer et à freiner.':'Approche sans accélérer.')]
 }
 if(c.i===1&&v>5){
  if(c.gear===2&&c.clutch<.15)return [5,v>30?'Ralentis pour revenir à 24–30 km/h.':v<24?'Accélère jusqu’à 24 km/h.':'Maintiens entre 24 et 30 km/h.']
  if(c.gear===2)return [4,'Relâche l’embrayage puis accélère doucement.']
  if(v<18&&c.gear===1&&c.clutch<.2)return [1,'Accélère avec '+gas+' jusqu’à 20 km/h.']
  return [3,'Relâche les gaz, débraye avec '+clutch+' et passe la '+short('2')+'.']
 }
 if(back&&c.s<152.7){
  if(Math.abs(c.s-149)<1.26&&v<.32){
   if(c.gear)return [4,'Débraye et passe au point mort '+short('N')+'.']
   return [5,'Serre le frein à main avec '+park+'.']
  }
  if(c.s<147.74)return [4,'Avance un peu en première. Vise le centre de la place.']
  if(v<.3&&c.gear===-1)return [4,'Relâche un peu l’embrayage pour finir de reculer.']
  return [4,'Encore '+Math.max(0,c.s-149).toFixed(1)+' m. Débraye et freine doucement.']
 }
 const g=back?-1:1
 if(c.gear!==g){
  if(c.clutch<.87)return [1,coarse?'Touche <b>Embrayage</b> pour débrayer à fond.':'Maintiens '+clutch+' pour débrayer à fond.']
  return [2,'Garde l’embrayage enfoncé et passe '+(back?'la marche arrière '+short('R'):'la première '+short('1'))+'.']
 }
 if(c.hand){
  if(hill){
   if(c.gas<.12)return [3,'Garde le frein à main. Accélère avec '+gas+'.']
   if(c.clutch>.53)return [3,'Garde les gaz. Relâche '+clutch+' jusqu’au repère jaune.']
   return [4,'Point de patinage ! Desserre '+park+' en gardant les gaz.']
  }
  return [3,'Desserre le frein à main'+(coarse?'.':' avec '+park+'.')]
 }
 if(c.clutch>.72&&c.gas<.08)return [4,back?'Relâche doucement '+clutch+' pour reculer.':'Garde l’embrayage enfoncé et accélère avec '+gas+'.']
 if(c.clutch>.18&&!clutchDown())return [4,back?'Recule doucement.':'L’embrayage remonte, dose les gaz.']
 if(c.clutch>.18)return [4,(back?'Recule doucement. ':'Garde un peu de gaz. ')+(coarse?'Retouche <b>Embrayage</b> pour le relâcher.':'Relâche '+clutch+' progressivement.')]
 if(back)return [4,'Recule droit. Centre de la place à '+(c.s-149).toFixed(1)+' m.']
 if(c.i===6)return [5,navigation(c)]
 if(c.i===5)return [5,'Conduite libre · Reste à droite et respecte les stops.']
 return [5,'Continue tout droit'+(c.i===1?' jusqu’à 20 km/h.':', encore '+Math.max(0,Math.ceil(lessons[c.i][5]-c.s+lessons[c.i][2]))+' m.')]
}
let lastAdvice='',lastFeedback='',lastTime=performance.now(),dtBank=0,lastPaint=0,lastBlink=0
function hud(){
 $('game').classList.toggle('cornering',Math.abs(c.steer)>.046)
 const [p,str]=c.independent?[0,goal(c.lesson)]:guidance()
 if(c.lesson===15&&!c.independent)$('lessonId').textContent=tr('EXAMEN · '+c.faults+' / 3 FAUTES')
 if(c.i===6){
  if(mapTick++%3===0)drawMap($('mini'),c)
  $('lim').textContent=c.street.limit
  $('lim').classList.toggle('excess',c.v*3.6>c.street.limit)
 }
 slots[0].classList.toggle('suggest',!c.independent&&c.gear===0&&c.clutch>.86&&c.i!==4&&c.lesson===1)
 if(lastAdvice!==str){
  $('advice').innerHTML=str;localize($('advice'));keyboard.annotate($('advice'))
  $('prog').innerHTML=!c.lesson||c.independent?'':Array.from({length:6},(_,i)=>'<i class="'+(i<=p?'lit':'')+'"></i>').join('')
  lastAdvice=str
 }
 for(const name of ['clutch','gas','brake']){
  let value=c[name]
  $(name).style.setProperty('--f',value.toFixed(2));$(name).classList.toggle('active',value>.02)
 }
 slots.forEach(n=>n.classList.toggle('sel',+n.dataset.g===c.gear))
 $('motor').classList.toggle('on',c.run);$('parking').classList.toggle('on',c.hand)
 $('contact').classList.toggle('on',c.ignition)
 $('contact').setAttribute('aria-pressed',String(c.ignition))
 $('contact').title=tr(c.ignition?'Couper le contact (M)':'Mettre le contact (M)')
 $('motor').classList.toggle('ready',!c.independent&&c.ignition&&!c.run&&c.clutch>=.9)
 $('motor').classList.toggle('turning',!!c.crank)
 $('motor').setAttribute('aria-pressed',String(!!c.crank))
 $('parking').title=tr(c.hand?'Desserrer le frein à main':'Serrer le frein à main')
 $('parking').setAttribute('aria-pressed',String(c.hand))
 $('blinkL').classList.toggle('on',c.blink<0||!!c.hazard);$('blinkR').classList.toggle('on',c.blink>0||!!c.hazard)
 $('hazard').classList.toggle('on',!!c.hazard);$('horn').classList.toggle('on',!!c.horn)
 $('lamps').classList.toggle('on',c.lamps===1||c.lamps===2);$('lamps').classList.toggle('high',c.lamps===2);$('lamps').classList.toggle('off',c.lamps===3)
 $('wiper').classList.toggle('on',c.wiper===1);$('wiper').classList.toggle('off',c.wiper===2)
 const blink=(c.blink!==0||c.hazard)&&c.time%.8<.42
 if(blink&&!lastBlink)sound.beep(990,.048,.12)
 lastBlink=blink
 let message=c.independent?(c.lesson===8&&c.m.alert?'●  !  ●':''):c.lesson===8&&c.m.alert?'FREINE ET DÉBRAYE !':c.wt>0?c.warn:issue(c)
 if(message!==lastFeedback){
  $('feedback').textContent=tr(message);$('feedback').classList.toggle('bad',!!c.stall||c.rpm>5000);lastFeedback=message
 }
 $('fspeed').textContent=Math.round(Math.abs(c.v)*3.6);$('fgear').textContent=c.gear===-1?'R':c.gear||'N'
 $('frpm').textContent=Math.round(c.rpm/10)*10+' '+tr('tr/min')
}
let dash
function head(){return keys.has('w')?1.18:keys.has('x')?-1.18:look}
function frame(t){
 const passed=Math.min(.12,(t-lastTime)/1000);lastTime=t
 if(!paused){
  dtBank+=passed
  while(dtBank>=1/120){
   const running=c.run,alarm=c.m.alert,prevRough=c.rough
   if(c.pendingStarter){
    if(!clutchDown()||!c.ignition)c.pendingStarter=false
    else if(c.clutch>=.9){c.pendingStarter=false;c.motor()}
   }
   c.tick(1/120,controls());view.simulate(c,1/120);evaluate(c,1/120,head());driving.check(c,prevRough)
   if(!alarm&&c.m.alert)sound.beep(920,.47,.45,'square',570)
   if(c.stall&&running)sound.beep(100,.27,.25,'sawtooth',24)
   dtBank-=1/120
   if(c.error||c.done){end();break}
  }
  sound.update(c,paused)
  if(t-lastPaint>29){hud();lastPaint=t}
  dash(c,mode)
  view.render(c,mode,t*.001,head())
  glass(c,mode,head(),view.sunlight)
 }
 requestAnimationFrame(frame)
}
function loseFocus(){if(view&&!paused&&c.time>1&&c.run)pause();clear()}
window.addEventListener('blur',loseFocus)
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()})
welcome()
mountTheory({drive:n=>driving.guided.has(n)?challenge(n):lesson(n),driving})
async function init(){
 try{
  view=initView($('road'),$('mirror'))
 }catch(err){
  console.warn(err)
  try{
   const {software}=await import('./software.js')
   view=initView($('road'),$('mirror'),software($('road')))
  }catch(failure){
   console.warn(failure)
   const {fallback}=await import('./lite.js')
   view=fallback($('road'),$('mirror'))
  }
 }
 dash=instruments($('dash'),$('wheel'),view.renderer)
 lastTime=performance.now();frame(lastTime)

}
init().catch(err=>{
 console.error(err);$('home').querySelector('p').textContent=tr('Chargement interrompu. Recharge la page.')
})
