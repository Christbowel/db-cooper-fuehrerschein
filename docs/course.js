import {lessons,clamp} from './sim.js'
import {tracks,setup,drive} from './drives.js'
import {axis,end,probe,navigation,lanes,controls,phase,locate} from './stadt.js'
export const stages=['Prise en main','Maîtrise du véhicule','Circulation en ville','Voies rapides','Évaluation','Perfectionnement','Parcours en ville','Grands axes et quartiers','Autoroute','Pluie et tombée de la nuit','Autonomie et examen']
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
  ['Examen blanc','Depuis le centre, rejoins l’A5 en respectant les feux et la signalisation.',4,6],
  ['Partir du bord','Clignotant gauche, contrôle par-dessus l’épaule, puis rejoins la voie.',5,6],
  ['Stop en zone 30','Reste sous 30 km/h, marque l’arrêt au Stop et regarde des deux côtés.',5,6],
  ['S’arrêter au bord','Signale, contrôle à droite et arrête-toi le long du trottoir avant le carrefour.',5,6],
  ['Distance de sécurité','Sur l’A5, suis la voiture de devant en gardant la moitié du compteur.',5,6],
  ['Monter les rapports','Pars de l’arrêt et atteins la quatrième sous 2 800 tr/min.',5,6]
 ].map(([name,task,stage,world])=>({name,task,stage,world})),...tracks]
export const num=n=>String(n).padStart(2,'0')
function rolling(c,s,d,v,g){
 Object.assign(c,c.i===5?{x:d,z:-s,a:0}:axis(s,d),{s,d,v,gear:g,rpm:v*[0,3.54,1.98,1.32,.98,.79,.64][g]*c.car.final*30/(.31*Math.PI),run:true,ignition:true,hand:false})
}
function park(c,x,z,a,running){
 const r=locate(x,z)
 Object.assign(c,{x,z,a,s:r.s,d:r.d,street:r,v:0,gear:0,hand:true})
 if(running)Object.assign(c,{run:true,ignition:true,rpm:850})
}
export function prepare(c,n){
 c.lesson=n
 c.m={progress:0,tip:catalog[n-1]?.task||'',hold:0,signalled:false,checked:false,violations:0,fast:0,travel:0,wait:false,close:0,rev:0,follow:0}
 if(n===6)rolling(c,66,1.9,9,3)
 if(n===7)rolling(c,42,1.9,6.94,2)
 if(n===8)rolling(c,64,1.9,8.48,2)
 if(n===9){rolling(c,62,1.96,7.8,2);c.time=1.6}
 if(n===10||n===11){rolling(c,78,1.97,4.7,2);c.time=12.4}
 if(n===12)rolling(c,1554,6.43,18.1,4)
 if(n===13)rolling(c,844,9.95,14.4,3)
 if(n===14)rolling(c,end-931,6.36,22.2,5)
 if(n===16)park(c,3.55,-140,0,false)
 if(n===17){park(c,-92,101.95,Math.PI/2,true);c.v=6.94;c.gear=2;c.hand=false;c.rpm=6.94*1.98*c.car.final*30/(.31*Math.PI)}
 if(n===18)rolling(c,140,1.95,8.33,3)
 if(n===19)rolling(c,1230,6.43,25,5)
 if(n===20){const p=axis(530,1.95);park(c,p.x,p.z,0,true)}
 if(n>20){setup(c,n,catalog[n-1]);c.begin=c.time;return}
 if(c.i===6){
  const clear=gap=>{const keep=c.flow.cars.filter(t=>Math.abs(t.s-c.s)>gap);c.flow.cars.length=0;c.flow.cars.push(...keep)}
  if(n>=16)clear(n===19?260:130)
  if(n===19){
   const lead=c.flow.cars.find(t=>t.side===1)
   Object.assign(lead,{s:c.s+58,lane:1,v:25.6});c.m.lead=lead
  }
  if(n>=9&&n<=14)clear(n===11?112:64)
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
 if(c.bumps&&n<=20&&n!==15)return fail(c.warn)
 if(n>20)return drive(c,dt,look,catalog[n-1],fail)
 if(n>15)return advanced(c,dt,look,v,fail,hold)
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
function advanced(c,dt,look,v,fail,hold){
 const n=c.lesson,m=c.m,{d,s}=c
 if(n===16){
  if(d>2.9&&c.blink===-1)m.signalled=true
  if(d>2.9&&look>.37&&c.run)m.checked=true
  if(d<2.9&&(!m.signalled||!m.checked))return fail('Avant de quitter le bord, mets le clignotant gauche et regarde par-dessus l’épaule.')
  m.tip=c.hand?'Prépare la première, puis desserre le frein à main.':!m.signalled?'Clignotant gauche avec A.':!m.checked?'Regarde par-dessus l’épaule gauche avec W.':d>2.6?'Rejoins doucement la voie de droite.':'Accélère jusqu’à 15 km/h et roule droit.'
  m.progress=(m.signalled?.25:0)+(m.checked?.25:0)+(d<2.6?.3:0)+m.hold*.2
  hold(d>1.2&&d<2.6&&v>=15&&Math.cos(c.a)>.99&&c.clutch<.1,1)
  if(s>290&&!c.done)fail('Fin de la zone. Rejoins la voie plus tôt.')
 }else if(n===17){
  const gap=-9.6-c.x
  m.fast=v>33?m.fast+dt:0
  if(m.fast>1)return fail('Zone 30 : tu as dépassé 30 km/h.')
  if(c.faults>0||gap<0&&!m.halt)return fail('Arrêt incomplet au Stop. Immobilise la voiture avant la ligne.')
  if(gap>0&&gap<4&&c.stopped>.5)m.halt=true
  if(m.halt&&c.stopped>0&&look>.37)m.left=true
  if(m.halt&&c.stopped>0&&look< -.37)m.right=true
  if(gap< -2&&!(m.left&&m.right))return fail('Regarde à gauche et à droite avant de repartir du Stop.')
  if(Math.abs(d)>3.4)return fail('Reste à droite dans la rue étroite.')
  m.tip=!m.halt?(gap<12?'Freine et arrête-toi avant la ligne.':'Zone 30. Approche du Stop sans dépasser 30 km/h.'):!m.left?'Regarde à gauche avec W.':!m.right?'Regarde à droite avec X.':'Repars en première et traverse tout droit.'
  m.progress=m.halt?.5+(m.left?.15:0)+(m.right?.15:0)+clamp(c.x/40,0,.2):clamp((c.x+92)/82,0,.45)
  if(c.x>40&&d>.6&&d<3.2&&Math.cos(c.a-Math.PI/2)>.98)c.done=true
 }else if(n===18){
  if(c.blink===1&&d<2.9)m.signalled=true
  if(look< -.37&&d<2.9)m.checked=true
  if(d>2.9&&(!m.signalled||!m.checked))return fail('Avant de te rabattre, mets le clignotant droit et contrôle l’angle mort à droite.')
  if(s>296)return fail('Arrêt interdit à moins de 5 m du carrefour. Arrête-toi plus tôt.')
  if(d>3.85)return fail('Trop près du trottoir. Garde quelques centimètres de marge.')
  m.tip=!m.signalled?'Clignotant droit avec F.':!m.checked?'Contrôle l’angle mort à droite avec X.':d<3.05?'Rapproche-toi du trottoir en douceur.':v>.5?'Freine et débraye pour t’arrêter le long du trottoir.':c.gear!==0?'Passe au point mort.':!c.hand?'Serre le frein à main.':'Voiture sécurisée.'
  m.progress=(m.signalled?.2:0)+(m.checked?.2:0)+(d>3.05?.2:0)+(v<.5?.2:0)+(c.hand?.2:0)
  if(d>=3.05&&c.stopped>.4&&c.gear===0&&c.hand&&c.run&&Math.cos(c.a)>.99)c.done=true
 }else if(n===19){
  const t=m.lead,gap=t.s-c.s-4.6,need=v/2
  t.cap=c.time-c.begin>9&&c.time-c.begin<13?19.4:0
  if(d<4.45)return fail('Reste dans la voie de droite pendant l’exercice.')
  if(gap<v*.28)return fail('Beaucoup trop près. Lève le pied dès que l’écart se réduit.')
  m.close=gap<need?m.close+dt:0
  if(m.close>2)return fail('Distance insuffisante : garde au moins la moitié du compteur en mètres.')
  const ok=gap>=need&&gap<=140&&v>=60
  m.follow=(m.follow||0)+(ok?dt:0)
  m.tip=gap<need?'Trop près. Lève le pied.':gap>140?'Rapproche-toi un peu de la voiture de devant.':t.v<21?'La voiture de devant freine. Adapte ta vitesse.':'Garde au moins '+Math.round(need)+' m.'
  m.progress=clamp(m.follow/16)
  if(m.follow>=16)c.done=true
  if(s>2400&&!c.done)fail('Fin de la zone. Reste plus régulier derrière la voiture de devant.')
 }else if(n===20){
  m.rev=c.clutch<.3&&c.gear>0&&c.rpm>2800?m.rev+dt:0
  if(m.rev>.6)return fail('Régime trop élevé. Passe le rapport supérieur avant 2 800 tr/min.')
  if(v>lanes(s).limit+5)return fail('Respecte la limitation de vitesse.')
  m.tip=c.hand?'Passe la première et desserre le frein à main.':c.gear<4?(c.rpm>2300&&c.clutch<.3?'Change de rapport maintenant.':'Accélère franchement et passe le rapport suivant vers 2 000 tr/min.'):'Stabilise-toi en quatrième entre 45 et 65 km/h.'
  m.progress=clamp(c.gear/4)*.8+m.hold*.1
  hold(c.gear>=4&&v>=45&&v<=65&&c.clutch<.1,2)
  if(s>830&&!c.done)fail('Fin de la zone. Monte les rapports plus tôt.')
 }
}
