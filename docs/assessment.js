// Guided credit and independent passes live in different sets. A V10 credit
// never becomes an independent pass by migration or by replaying the dialog.
export function assessment(storage,limit=20){
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=limit
 function read(key){try{return JSON.parse(storage?.getItem(key)||'null')}catch{return null}}
 const old=read('embraye-v1'),data=read('db-driving-11')
 const set=values=>new Set(Array.isArray(values)?values.filter(valid):[])
 const solo=set(data?.solo),guided=set(data?.guided),seen=set(data?.seen)
 if(Array.isArray(old))for(const i of old)if(valid(i+1))guided.add(i+1)
 for(const i of solo)guided.add(i)
 function save(){
  try{storage?.setItem('db-driving-11',JSON.stringify({guided:[...guided],solo:[...solo],seen:[...seen]}))}catch{}
 }
 return {solo,guided,seen,
  tutorial(n){if(valid(n)){seen.add(n);save()}},
  start(c,independent){
   c.independent=!!(independent&&guided.has(c.lesson))
   c.jolts=0;c.usedHelp=false
  },
  assist(c){if(c.independent){c.independent=false;c.usedHelp=true}},
  check(c,previous){
   if(c.rough>.9&&previous<=0)c.jolts++
   if(c.independent&&c.lesson===1&&c.stalls){c.error='Le moteur a calé.';c.done=false}
  },
  finish(c){
   if(!valid(c.lesson)||c.error||!c.done)return false
   if(c.independent&&!c.usedHelp&&guided.has(c.lesson)){
    if(c.lesson===1&&c.stalls)return false
    solo.add(c.lesson)
   }else guided.add(c.lesson)
   save()
   return true
  }
 }
}
export const objectives=[
 'Parcours 20 m en première sans caler.|Drive 20 m in first without stalling.|Fahre im ersten Gang 20 m, ohne abzuwürgen.',
 'Stabilise la deuxième à 24–30 km/h pendant 1,4 s.|Hold 24–30 km/h in second for 1.4 s.|Halte im zweiten Gang 1,4 s lang 24–30 km/h.',
 'Arrêt à moins de 3 m avant la ligne, au point mort.|Stop in neutral within 3 m before the line.|Im Leerlauf höchstens 3 m vor der Linie halten.',
 'Monte 15 m en première. Recul maximal de 50 cm.|Climb 15 m in first. Maximum rollback 50 cm.|15 m im ersten Gang bergauf, höchstens 50 cm zurückrollen.',
 'Stationne en marche arrière et sécurise le véhicule.|Reverse into the bay and secure the car.|Rückwärts einparken und Fahrzeug sichern.',
 'Termine en deuxième à 18–24 km/h pendant 1,5 s.|Finish in second at 18–24 km/h for 1.5 s.|Im zweiten Gang 1,5 s lang 18–24 km/h halten.',
 'Tiens ta voie sur 70 m à 20–30 km/h.|Hold your lane for 70 m at 20–30 km/h.|70 m lang bei 20–30 km/h die Spur halten.',
 'À 30 km/h, arrêt d’urgence au signal, en 15 m maximum.|At 30 km/h, stop within 15 m of the signal.|Bei 30 km/h nach dem Signal in höchstens 15 m anhalten.',
 'Arrêt à moins de 4 m avant la ligne, puis traverse au vert.|Stop within 4 m of the line, then cross on green.|Höchstens 4 m vor der Linie halten, bei Grün überqueren.',
 'Première à droite, Kasinostraße.|First right onto Kasinostraße.|Erste Straße rechts in die Kasinostraße.',
 'Première à gauche, Kasinostraße.|First left onto Kasinostraße.|Erste Straße links in die Kasinostraße.',
 'Rejoins la voie de gauche à au moins 50 km/h.|Move into the left lane at 50 km/h or more.|Bei mindestens 50 km/h auf die linke Spur wechseln.',
 'Rejoins l’A5 à au moins 55 km/h.|Join the A5 at 55 km/h or more.|Mit mindestens 55 km/h auf die A5 auffahren.',
 'Sortie Darmstadt. Termine à 50 km/h maximum.|Darmstadt exit. Finish at 50 km/h or less.|Ausfahrt Darmstadt. Am Ende höchstens 50 km/h.',
 'Du centre à l’A5. Moins de trois fautes.|City centre to A5. Fewer than three faults.|Innenstadt bis A5. Weniger als drei Fehler.',
 'Clignotant et regard à gauche avant de quitter le bord, puis 15 km/h dans la voie.|Signal and look left before leaving the kerb, then 15 km/h in lane.|Vor dem Anfahren links blinken und Schulterblick, dann 15 km/h in der Spur.',
 'Zone 30 respectée, arrêt complet au Stop, regard à gauche et à droite.|Keep to 30, stop fully at the stop sign, look left and right.|Tempo 30 einhalten, am Stoppschild vollständig halten, links und rechts schauen.',
 'Rabats-toi signalé, à plus de 5 m du carrefour, au point mort et frein serré.|Pull in with a signal, over 5 m before the junction, in neutral with the handbrake on.|Mit Blinker rechts ranfahren, mehr als 5 m vor der Kreuzung, Leerlauf und Handbremse.',
 'Suis la voiture 16 s en gardant au moins la moitié du compteur.|Follow the car for 16 s with at least half the speedometer as gap.|16 s folgen, mindestens halber Tacho Abstand.',
 'Quatrième à 45–65 km/h sans dépasser 2 800 tr/min.|Fourth gear at 45–65 km/h without exceeding 2,800 rpm.|Vierter Gang bei 45–65 km/h, nie über 2.800 U/min.'
]
