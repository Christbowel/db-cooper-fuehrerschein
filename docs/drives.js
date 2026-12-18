import {plan,locate,replan,point,upcoming,metres,direction} from './route.js'
import {geoFlow,geoTick} from './geo.js'
const {sin,cos,abs,min,max,PI}=Math
export const tracks=[
 ['Premier parcours en ville','Démarre au Mathildenplatz et rejoins la Hügelstraße en suivant les indications.',6,['Mathildenplatz','Hügelstraße'],{max:6},
  'Parcours court et complet : départ, quatre virages, arrivée garée.|Short full route: start, four turns, parked finish.|Kurze ganze Fahrt: Anfahren, vier Abbiegungen, Parken am Ziel.'],
 ['Clignotant à chaque virage','Six virages autour de la Bismarckstraße. Chaque oubli de clignotant compte.',6,['Bismarckstraße','Kasinostraße','Landwehrstraße'],{max:3,signal:true},
  'Six virages signalés au moins 30 m avant.|Six turns signalled at least 30 m ahead.|Sechs Abbiegungen, mindestens 30 m vorher geblinkt.'],
 ['Contrôle avant de tourner','Avant chaque virage, regarde du côté où tu tournes : W à gauche, X à droite.',6,['Landgraf-Georg-Straße','Soderstraße','Heinrichstraße'],{max:3,look:true},
  'Regard latéral avant chaque virage.|Side check before every turn.|Schulterblick vor jeder Abbiegung.'],
 ['Zones 30 du Johannesviertel','Rues étroites limitées à 30. La tolérance de vitesse est réduite.',6,['Kiesstraße','Karlstraße','Hochstraße','Mühlstraße'],{max:4,strict:true},
  'Zones 30 sans dépassement de plus de 3 km/h.|30 zones, never more than 3 km/h over.|Tempo 30, nie mehr als 3 km/h zu schnell.'],
 ['Feux du centre-ville','Rheinstraße, Neckarstraße et Bleichstraße : feux, voies multiples et carrefours.',6,['Rheinstraße','Neckarstraße','Bleichstraße','Kasinostraße'],{max:5},
  'Centre-ville sans feu grillé ni excès de vitesse.|City centre with no red light or speeding.|Innenstadt ohne Rotlicht und ohne Tempoverstoß.'],
 ['Arrêts au bord de la route','Trois arrêts demandés en chemin. Arrête-toi à droite, puis repars en sécurité.',6,['Wilhelminenstraße','Riedeselstraße','Saalbaustraße','Grafenstraße','Mathildenplatz'],{max:5,halt:true},
  'Trois arrêts demandés, repartir avec clignotant et contrôle.|Three requested stops, moving off with signal and check.|Drei verlangte Halte, Anfahren mit Blinker und Schulterblick.'],
 ['Suivre la carte','Aucune indication écrite : suis la ligne bleue de la carte jusqu’à l’arrivée.',6,['Steubenplatz','Goebelstraße','Wilhelm-Leuschner-Straße','Feldbergstraße','Kasinostraße'],{max:6,map:true},
  'Quatre kilomètres guidés seulement par la carte.|Four kilometres guided only by the map.|Vier Kilometer nur nach der Karte.'],
 ['Conduite souple','Pas de freinage brusque, pas d’à-coup. Anticipe chaque arrêt.',6,['Heinrichstraße','Karlstraße','Wilhelminenstraße','Riedeselstraße'],{max:4,smooth:true},
  'Aucun freinage brusque ni à-coup d’embrayage.|No harsh braking or clutch jolt.|Keine Vollbremsung und kein Ruckeln.'],
 ['Éco-conduite','Passe les rapports tôt et garde le moteur sous 2 500 tr/min.',6,['Frankfurter Straße','Pankratiusstraße','Kranichsteiner Straße','Heinheimer Straße'],{max:5,eco:true},
  'Cinq kilomètres sous 2 500 tr/min embrayé.|Five kilometres below 2,500 rpm in gear.|Fünf Kilometer unter 2.500 U/min.'],
 ['Grands axes du centre','Berliner Allee, Rheinstraße et Kasinostraße : voies multiples, insertion et feux.',7,['Berliner Allee','Rheinstraße','Kasinostraße','Bleichstraße'],{max:5},
  'Grands axes à 50 km/h, voie de droite, feux respectés.|Main roads at 50 km/h, right lane, lights obeyed.|Hauptstraßen mit 50 km/h, rechte Spur, Ampeln beachtet.'],
 ['Vers la Mathildenhöhe','Montée vers la colline : démarrages en côte, rapports adaptés, virages.',7,['Mathildenplatz','Alexanderstraße','Nieder-Ramstädter Straße','Olbrichweg'],{max:6},
  'Six kilomètres avec pentes, sans calage ni recul.|Six kilometres with hills, no stall or rollback.|Sechs Kilometer mit Steigungen, ohne Abwürgen.'],
 ['Ruelles du Martinsviertel','Rues étroites et priorités à droite dans le quartier Martin.',7,['Dieburger Straße','Gutenbergstraße','Wenckstraße','Lichtenbergstraße'],{max:4,look:true},
  'Quartier résidentiel, regard à chaque carrefour.|Residential area, checks at every junction.|Wohnviertel, Blick an jeder Kreuzung.'],
 ['Heidelberger Straße et Eifelring','Cinq kilomètres vers le sud : axes à 50 et 60, carrefours à feux.',7,['Rheinstraße','Heidelberger Straße','Eifelring'],{max:5},
  'Cinq kilomètres en tenant les limitations.|Five kilometres within the limits.|Fünf Kilometer innerhalb der Grenzen.'],
 ['Tour du centre','Boucle de huit kilomètres autour du centre, retour au Mathildenplatz.',7,['Mathildenplatz','Heinrichstraße','Heidelberger Straße','Rheinstraße','Kasinostraße','Frankfurter Straße','Mathildenplatz'],{max:7},
  'Huit kilomètres avec moins de huit fautes.|Eight kilometres with fewer than eight faults.|Acht Kilometer mit weniger als acht Fehlern.'],
 ['Vers l’autoroute A5','De la Berliner Allee à l’A5 : accélération, insertion, distance de sécurité.',8,['Berliner Allee','Rheinstraße','A 5'],{max:4,distance:true},
  'Insertion à vitesse adaptée, distance d’au moins la moitié du compteur.|Merge at matching speed, keep at least half the speedometer as gap.|Einfädeln mit passender Geschwindigkeit, halber Tacho Abstand.'],
 ['Retour de l’autoroute','De l’A 672 au centre : décélération, sortie et retour à 50 km/h.',8,['A 672','Rheinstraße','Mathildenplatz'],{max:4,strict:true},
  'Sortie d’autoroute et respect de chaque palier de vitesse.|Motorway exit and every speed step respected.|Ausfahrt und jede Geschwindigkeitsstufe eingehalten.'],
 ['Pluie en ville','Chaussée mouillée : distances doublées, freinage progressif.',9,['Elisabethenstraße','Saalbaustraße','Adelungstraße','Grafenstraße'],{max:4,sky:2,smooth:true},
  'Pluie sans freinage brusque ni choc.|Rain with no harsh braking or contact.|Regen ohne Vollbremsung und ohne Berührung.'],
 ['À la tombée de la nuit','Vers la gare à l’heure bleue : visibilité réduite, piétons, feux.',9,['Mornewegstraße','Goebelstraße','Feldbergstraße','Dolivostraße'],{max:4,sky:3},
  'Deux kilomètres à la tombée de la nuit sans faute grave.|Two kilometres at dusk with no serious fault.|Zwei Kilometer in der Dämmerung ohne schweren Fehler.'],
 ['Pluie sur les grands axes','Rheinstraße sous la pluie : allure adaptée et distance de sécurité.',9,['Haardtring','Am Kavalleriesand','Rheinstraße','Havelstraße','Spreestraße'],{max:4,sky:2,distance:true},
  'Pluie, voie rapide urbaine, distance tenue.|Rain, urban arterial, gap kept.|Regen, Hauptstraße, Abstand gehalten.'],
 ['Navigation autonome','Ouest de la ville sans aide écrite : carte seule, regard à chaque virage.',10,['Wilhelm-Glässing-Straße','Mathildenstraße','Hoffmannstraße','Roquetteweg','Herdweg'],{max:4,map:true,look:true},
  'Carte seule, contrôles complets.|Map only, full checks.|Nur Karte, vollständige Kontrollen.'],
 ['Autonomie sur la colline','De la Pützerstraße à la Dieburger Straße : pentes, quartiers résidentiels, sans aide.',10,['Pützerstraße','Erbacher Straße','Spessartring','Wolfskehlstraße','Fiedlerweg','Olbrichweg','Dieburger Straße'],{max:4,map:true,signal:true},
  'Parcours vallonné sans aide écrite.|Hilly route without written help.|Hügelige Strecke ohne schriftliche Hilfe.'],
 ['Examen pratique blanc','Neuf kilomètres comme le jour de l’examen : toutes les règles comptent.',10,['Kasinostraße','Neckarstraße','Heinrichstraße','Nieder-Ramstädter Straße','Teichhausstraße','Landgraf-Georg-Straße','Dieburger Straße','Frankfurter Straße','Bismarckstraße'],{max:3,exam:true,signal:true,look:true,strict:true,smooth:true},
  'Neuf kilomètres, au plus trois fautes légères, aucune faute éliminatoire.|Nine kilometres, at most three minor faults, no disqualifying fault.|Neun Kilometer, höchstens drei leichte Fehler, kein schwerer Fehler.']
].map(([name,task,stage,route,rules,goal])=>({name,task,stage,route,rules,goal,world:6,spawn:3}))
const cache=new Map
export function course(n,t){
 if(!cache.has(n))cache.set(n,plan(t.route))
 return cache.get(n)
}
export function setup(c,n,t){
 const r=course(n,t)
 const p=point(r,3)
 Object.assign(c,{real:true,x:p.x,z:p.z,a:p.a,v:0,gear:0,rpm:0,run:false,ignition:false,hand:true,route:r,startIndex:3})
 c.m.k=0;Object.assign(c.m,{seen:new Set,sig:new Set,looked:new Set,halted:new Set,fast:0,hard:0,high:0,close:0,away:0,wrong:0,lost:0,jolts:0,log:[]})
 c.flow=geoFlow(c);geoTick(c,0)
}
export function steps(r){return r.turns.filter(t=>t.dir).length}
export function drive(c,dt,look,t,fail){
 const m=c.m,R=t.rules,v=c.v*3.6
 let r=c.route
 const fault=msg=>{c.faults++;m.log.push(msg);c.notify(msg+' · une faute',2.6)}
 const at=locate(r,c,m.k)
 m.k=at.i
 if(at.d>24&&v>2){
  m.away+=dt
  if(m.away>1.2){
   const nr=replan(c,r,m.s||0)
   m.away=0
   if(nr){c.route=r=nr;m.k=0;m.lost++;m.seen=new Set;m.sig=new Set;m.looked=new Set;c.notify('Itinéraire recalculé',2.4);return}
  }
 }else m.away=0
 const s=at.s,street=c.street
 m.s=s
 if(c.lastRed&&c.lastRed!==m.red){m.red=c.lastRed;return fail('Feu rouge franchi. Faute éliminatoire.')}
 if(c.bumps>=3)return fail('Trois chocs contre la bordure ou un véhicule. Le parcours s’arrête.')
 if(street?.one&&cos(c.a-street.a)< -.5&&v>3&&(at.d>6||point(r,s).name!==street.name)){m.wrong+=dt;if(m.wrong>2.5)return fail('Sens interdit. Faute éliminatoire.')}else m.wrong=0
 const limit=street?.limit||50,over=v-limit
 if(over>(R.strict?3:6)){m.fast+=dt;if(m.fast>2&&!m.speeding){m.speeding=true;fault('Excès de vitesse')}}
 else if(over<1){m.fast=0;m.speeding=false}
 if(over>21){m.wild=(m.wild||0)+dt;if(m.wild>1.5)return fail('Excès de vitesse de plus de 20 km/h. Faute éliminatoire.')}else m.wild=0
 for(const turn of r.turns){
  if(!turn.dir||m.seen.has(turn))continue
  const gap=turn.s-s
  if(gap>80)break
  if(gap<70&&gap>-4){
   if(c.blink===turn.dir)m.sig.add(turn)
   if(look*-turn.dir>.37)m.looked.add(turn)
  }
  if(gap< -10){
   m.seen.add(turn)
   if(!m.sig.has(turn))fault('Clignotant oublié')
   if(R.look&&!m.looked.has(turn))fault('Contrôle oublié avant de tourner')
  }
 }
 if(R.smooth||R.exam){
  if(c.acc< -4.6&&v>8){if(!m.braked){m.braked=true;fault('Freinage brusque')}}else if(c.acc> -2)m.braked=false
  if(c.jolts>m.jolts){m.jolts=c.jolts;fault('À-coup à l’embrayage')}
 }
 if(c.weather>=2&&c.lamps===3&&Math.abs(c.v)>2&&!m.dark){m.dark=true;fault('Feux éteints alors que la visibilité baisse (L)')}
 if(R.eco){
  m.high=c.rpm>2500&&c.clutch<.2&&c.gear>0?m.high+dt:0
  if(m.high>1.5&&!m.revving){m.revving=true;fault('Régime trop élevé')}else if(m.high===0)m.revving=false
 }
 if(R.distance&&v>30){
  let gap=Infinity
  for(const o of c.flow.cars){const dx=o.x-c.x,dz=o.z-c.z,f=dx*sin(c.a)-dz*cos(c.a),side=abs(dx*cos(c.a)+dz*sin(c.a));if(f>0&&side<1.9)gap=min(gap,f-4.5)}
  m.close=gap<v/2?m.close+dt:0
  if(m.close>2.5&&!m.tail){m.tail=true;fault('Distance de sécurité insuffisante')}else if(m.close===0)m.tail=false
 }
 if(R.halt)for(const mark of r.marks||[]){
  if(m.halted.has(mark))continue
  if(abs(s-mark)<30&&c.stopped>1.5)m.halted.add(mark)
  else if(s>mark+35){m.halted.add(mark);fault('Arrêt demandé non effectué')}
 }
 if(c.faults>R.max)return fail('Plus de '+R.max+' fautes : '+[...new Set(m.log)].slice(-3).join(', ')+'.')
 const rest=r.len-s
 m.progress=min(1,s/r.len)
 if(rest<22&&c.stopped>.8&&c.hand){m.extra=metres(r.len)+' · '+m.log.length+' faute(s) de parcours'+(m.lost?' · '+m.lost+' recalcul(s)':'');c.done=true;return}
 m.tip=advice(c,r,s,rest,v,limit,R,m)
}
function advice(c,r,s,rest,v,limit,R,m){
 if(!c.ignition||!c.run)return 'Démarre : contact, embrayage enfoncé, démarreur.'
 if(c.hand&&v<1&&s<20)return 'Clignotant gauche, regard à gauche, puis desserre le frein à main.'
 if(rest<60)return 'Arrivée · Arrête-toi à droite et serre le frein à main.'
 const light=c.signal
 if(light&&light.signal!=='green'&&light.gap>0&&light.gap<70)return (light.signal==='amber'?'Feu orange':'Feu rouge')+' à '+Math.ceil(light.gap)+' m'
 if(R.halt)for(const mark of r.marks||[])if(!m.halted.has(mark)&&mark-s<120&&mark-s>-30)return 'Arrêt demandé dans '+metres(max(0,mark-s))+' · arrête-toi à droite.'
 const warn=!R.exam&&v>limit+3?'Ralentis · '+limit+' km/h · ':''
 if(R.map)return warn+'Suis l’itinéraire sur la carte · '+metres(rest)+' restants'
 const next=upcoming(r,s)
 if(next&&next.s-s<260)return warn+'Dans '+metres(max(0,next.s-s))+' · '+direction(next)+' · '+next.name
 return warn+'Suis '+(c.street?.name||point(r,s).name)+(next?' · '+metres(next.s-s):' · '+metres(rest)+' restants')
}
export function brief(n,t){
 const r=course(n,t),R=t.rules
 const rules=[R.signal&&'chaque virage doit être signalé',R.look&&'regarde du côté où tu tournes (W ou X)',R.strict&&'tolérance de vitesse réduite à 3 km/h',R.halt&&'trois arrêts demandés en chemin',R.map&&'aucune indication écrite, seulement la carte',R.smooth&&'pas de freinage brusque ni d’à-coup',R.eco&&'reste sous 2 500 tr/min embrayé',R.distance&&'au-delà de 30 km/h, garde la moitié du compteur en mètres'].filter(Boolean)
 return t.task+' Parcours de '+metres(r.len)+', '+steps(r)+' virages. '+(rules.length?'Points évalués : '+rules.join(', ')+'. ':'')+'Démarre le moteur, quitte le stationnement avec clignotant et regard, suis l’itinéraire puis gare-toi à droite et serre le frein à main à l’arrivée. Au-delà de '+R.max+' fautes, l’essai s’arrête. Feu rouge, sens interdit, excès de plus de 20 km/h ou trois chocs arrêtent aussi l’essai.'
}
