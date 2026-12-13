import {lessons,clamp} from './sim.js'
import {axis,end,probe,navigation,lanes,controls,phase} from './stadt.js'
export const stages=['Prise en main','Maîtrise du véhicule','Circulation en ville','Voies rapides','Évaluation']
export const catalog=[...lessons.slice(0,5).map(([name,task],i)=>({name,task,stage:i===4?1:0,world:i})),
 ...[
  ['Rétrograder','Passe de la troisième à la deuxième et stabilise-toi entre 18 et 24 km/h.',1,5],
  ['Tenir sa voie','Reste à droite entre 20 et 30 km/h sur 70 mètres.',1,5],
  ['Freinage d’urgence','Garde 30 km/h. Au signal, freine à fond et débraye.',1,5],
  ['Feu tricolore','Arrête-toi avant la ligne au rouge, puis repars au vert.',2,6],
  ['Tourner à droite','Signale et prends la première à droite dans la Kasinostraße.',2,6],
  ['Tourner à gauche','Contrôle le trafic, signale et prends la première à gauche.',2,6],
  ['Changer de voie','Vérifie à gauche, signale puis change de voie à plus de 50 km/h.',3,6],
  ['Insertion sur l’A5','Accélère sur la bretelle, contrôle à gauche et insère-toi.',3,6],
  ['Sortie vers Darmstadt','Reste à droite, signale la sortie et adapte ta vitesse au retour en ville.',3,6],
  ['Examen blanc','Depuis le centre, rejoins l’A5 en respectant les feux et la signalisation.',4,6]
 ].map(([name,task,stage,world])=>({name,task,stage,world}))]
export const num=n=>String(n).padStart(2,'0')
function rolling(c,s,d,v,g){
 Object.assign(c,c.i===5?{x:d,z:-s,a:0}:axis(s,d),{s,d,v,gear:g,rpm:v*[0,3.54,1.98,1.32,.98,.79,.64][g]*c.car.final*30/(.31*Math.PI),run:true,ignition:true,hand:false})
}
export function prepare(c,n){
 c.lesson=n
 c.m={progress:0,tip:catalog[n-1]?.task||'',hold:0,signalled:false,checked:false,violations:0,fast:0,travel:0,wait:false}
 if(n===6)rolling(c,66,1.9,9,3)
 if(n===7)rolling(c,42,1.9,6.94,2)
 if(n===8)rolling(c,64,1.9,8.48,2)
 if(n===9){rolling(c,62,1.96,7.8,2);c.time=1.6}
 if(n===10||n===11){rolling(c,78,1.97,4.7,2);c.time=12.4}
 if(n===12)rolling(c,1554,6.43,18.1,4)
 if(n===13)rolling(c,844,9.95,14.4,3)
 if(n===14)rolling(c,end-931,6.36,22.2,5)
 if(c.i===6){
  if(n>=9&&n<=14)c.flow.cars=c.flow.cars.filter(t=>Math.abs(t.s-c.s)>(n===11?112:64))
  c.flow.update(c,0)
 }
 c.begin=c.time
}
export function evaluate(c,dt,look){
 const n=c.lesson,m=c.m
 if(!n||n<6||c.done||c.error)return
 const v=c.v*3.6,{d,s}=c
 const fail=msg=>{c.error=msg}
 const hold=(ok,t)=>{m.hold=ok?m.hold+dt:0;if(m.hold>=t)c.done=true}
 if(c.stall&&n===8)return fail('Le moteur a calé. Débraye en même temps que tu freines.')
 if(n===6){
  m.tip=c.gear!==2?'Relâche les gaz, débraye et passe la deuxième.':'Stabilise entre 18 et 24 km/h pendant 1,5 s.'
  hold(v>=18&&v<=24&&c.gear===2&&c.clutch<.1&&c.run,1.5)
  m.progress=(c.gear===2?.55:0)+m.hold*.3
  if(s>155)fail('Fin de la zone. Ralentis avant de rétrograder.')
 }else if(n===7){
  if(d<1.01||d>3.1)return fail('Tu as quitté le centre de ta voie. Corrige avec de petites impulsions.')
  if(v>=20&&v<=30)m.travel+=c.v*dt
  m.tip=(v<20?'Accélère un peu. ':v>30?'Lève le pied. ':'Garde le cap. ')+Math.ceil(70-m.travel)+' m à 20–30 km/h.'
  m.progress=m.travel/70
  if(m.travel>=70)c.done=true
  if(s>164&&!c.done)fail('Pas assez de distance dans la plage demandée.')
 }else if(n===8){
  if(!m.alert){
   m.tip='Maintiens 25–35 km/h. Attends le signal.'
   if(c.brake>.28||v<21||v>38)return fail('Maintiens ta vitesse en attendant le signal.')
   if(c.dist>=20){m.alert=true;m.at=c.dist;m.when=c.time}
  }else{
   m.tip='FREINE À FOND ET DÉBRAYE !'
   if(c.brake>.09&&!m.react)m.react=c.time-m.when
   m.max=Math.max(m.max||0,c.brake)
   m.progress=1-v/35
   if(c.dist-m.at>15)fail('Plus de 15 m après le signal. Réagis plus vite et freine à fond.')
   else if(v<.25&&c.stopped>.15){
    if(m.max>=.85&&c.clutch>.7&&c.run&&d>1){c.done=true;m.extra='Réaction en '+m.react.toFixed(2)+' s · '+(c.dist-m.at).toFixed(1)+' m de freinage et réaction.'}
    else fail('Enfonce les deux pédales à fond et reste à droite.')
   }
  }
 }else if(n===9){
  const gap=100.4-s,green=phase(controls[5],true,c.time)==='green'
  if(gap>0&&gap<4.2&&c.stopped>.35&&!green)m.wait=true
  if(!m.wait&&(gap<0||green))return fail('Immobilise la voiture juste avant la ligne pendant le rouge.')
  if(!green&&gap<0)return fail('Tu as franchi la ligne avant le feu vert.')
  m.progress=m.wait?.72:clamp((s-62)/48,0,.62)
  m.tip=m.wait?(green?'Vert · Repars en première et traverse.':'Garde le frein. Attends le vert.'):(gap<7?'Débraye et arrête-toi. ':'Feu rouge. ')+'Ligne à '+Math.max(0,gap).toFixed(1)+' m.'
  if(m.wait&&s>118&&d>0)c.done=true
 }else if(n===10||n===11){
  const f=n===10?1:-1
  if(c.blink===f&&c.z> -105)m.signalled=true
  if(c.z< -106&&!m.signalled)return fail('Mets ton clignotant avant d’entrer dans le carrefour.')
  if(c.z< -120||c.x*f< -7)return fail('Tu as manqué la rue demandée.')
  if(c.z< -99&&v>23)return fail('Ralentis avant de tourner.')
  if(c.faults>0&&c.passed)return fail('Respecte le feu et laisse passer les autres véhicules.')
  m.tip=!m.signalled?'Clignotant '+(f>0?'droit':'gauche')+' avant le carrefour.':'Tourne à '+(f>0?'droite':'gauche')+' puis reste sur ta droite.'
  m.progress=m.signalled?.45+clamp(f*c.x/32,0,.5):.1
  if(f*c.x>13&&sinHeading(c)*f>.87&&(c.z+110)*f>.8)c.done=true
 }else if(n===12||n===13){
  const dividing=n===12?4.45:8.28,goal=n===12?50:55
  if(look>.37)m.checked=true
  if(c.blink===-1&&d>dividing)m.signalled=true
  if(d<dividing&&(!m.signalled||!m.checked))return fail('Avant de te décaler, vérifie à gauche et mets le clignotant.')
  if(n===13&&d<dividing&&v<goal)return fail('Vitesse insuffisante pour cet exercice. Accélère davantage sur la bretelle.')
  m.tip=!m.checked?'Contrôle à gauche avec la touche W ou glisse la vue vers la droite.':!m.signalled?'Mets le clignotant gauche.':v<goal?'Atteins au moins '+goal+' km/h.':'Quand la voie est libre, décale-toi à gauche et stabilise-toi.'
  m.progress=(m.checked?.2:0)+(m.signalled?.2:0)+(d<dividing?.32:0)+m.hold*.18
  hold(d<dividing-.88&&d>dividing-2.95&&v>=goal&&Math.cos(c.a)>.993,1.2)
  if(s>(n===12?1790:1129)&&!c.done)fail('Fin de la zone. Anticipe ton décalage.')
 }else if(n===14){
  const rest=end-s
  if(c.blink===1&&rest>755)m.signalled=true
  if(!m.signalled&&rest<755)return fail('Préviens les autres en mettant le clignotant droit avant la sortie.')
  if(d<1.48||d>4.78&&rest<600)return fail('Reste dans la voie de sortie.')
  m.tip=!m.signalled?'Annonce la sortie avec le clignotant droit.':rest>820?'Prépare-toi à ralentir à 70 km/h.':'Ralentis à 50 km/h et suis le rétrécissement.'
  m.progress=(931-rest)/380
  if(rest<727&&v>75||rest<570&&v>54)fail('Tu es arrivé trop vite dans la zone limitée.')
  else if(rest<550&&v>5&&v<=51)c.done=true
 }else if(n===15){
  const {road,against}=probe(c)
  if(against)return fail('Contresens. Reprends le parcours en restant à droite.')
  m.fast=v>road.limit+4?m.fast+dt:0
  if(m.fast>1.3){m.fast=0;c.faults++;c.notify('Excès de vitesse · une faute',2)}
  if(c.passed&&c.wt>0&&c.warn.includes('rouge'))return fail('Feu rouge franchi. Le parcours est interrompu.')
  if(c.faults>=3)return fail('Trois fautes. Recommence en privilégiant la précision.')
  if(s>728&&s<1140&&c.blink===-1)m.signalled=true
  if(s>728&&s<1140&&look>.37)m.checked=true
  m.tip=navigation(c);m.progress=clamp(s/1190)
  if(s>=1190&&s<1400&&d>1.4&&d<7.7&&v>55){
   if(m.signalled&&m.checked)c.done=true
   else fail('Insertion non signalée ou contrôle à gauche oublié.')
  }
 }
}
function sinHeading(c){return Math.sin(c.a)}
