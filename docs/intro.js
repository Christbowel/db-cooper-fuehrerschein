const n=(x,y,k)=>'<g class="tag"><circle cx="'+x+'" cy="'+y+'" r="11"/><text x="'+x+'" y="'+(y+4.5)+'">'+k+'</text></g>'
const cockpit='<svg viewBox="0 0 640 380" role="img" aria-label="cockpit">'+
 '<path class="dash" d="M10 150Q320 60 630 150V215H10z"/>'+
 '<path class="glassArea" d="M40 20H600L630 140Q320 52 10 140z"/>'+
 '<rect class="mirror" x="282" y="26" width="76" height="20" rx="6"/>'+
 '<rect class="mirror" x="18" y="118" width="46" height="26" rx="8"/><rect class="mirror" x="576" y="118" width="46" height="26" rx="8"/>'+
 '<rect class="cluster" x="160" y="118" width="170" height="54" rx="20"/><circle class="gauge" cx="205" cy="145" r="20"/><circle class="gauge" cx="285" cy="145" r="20"/>'+
 '<circle class="wheel" cx="245" cy="212" r="78"/><circle class="hub" cx="245" cy="212" r="24"/>'+
 '<rect class="stalk" x="132" y="196" width="46" height="9" rx="4"/><rect class="stalk" x="312" y="196" width="46" height="9" rx="4"/>'+
 '<rect class="console" x="372" y="150" width="96" height="54" rx="8"/><path class="button" d="M420 160l9 15h-18z"/>'+
 '<rect class="tunnel" x="392" y="215" width="70" height="150" rx="14"/><circle class="knob" cx="427" cy="246" r="13"/><rect class="lever" x="417" y="290" width="20" height="56" rx="6"/>'+
 '<rect class="pedal" x="140" y="318" width="34" height="46" rx="6"/><rect class="pedal" x="208" y="318" width="44" height="40" rx="6"/><rect class="pedal" x="284" y="312" width="24" height="56" rx="6"/>'+
 '<rect class="key" x="352" y="226" width="22" height="14" rx="4"/>'+
 n(320,36,1)+n(41,112,2)+n(245,180,3)+n(206,125,4)+n(286,125,5)+n(150,186,6)+n(342,186,7)+n(437,160,8)+n(450,240,9)+n(452,300,10)+n(157,306,11)+n(230,306,12)+n(296,300,13)+n(363,218,14)+'</svg>'
const pedals='<svg viewBox="0 0 640 230" role="img" aria-label="pedals">'+
 '<text class="cap" x="160" y="22">MANUEL · MANUAL · SCHALTGETRIEBE</text><text class="cap" x="480" y="22">AUTOMATIQUE · AUTOMATIC · AUTOMATIK</text>'+
 '<rect class="pedal" x="70" y="60" width="44" height="64" rx="8"/><rect class="pedal" x="140" y="66" width="56" height="56" rx="8"/><rect class="pedal" x="222" y="52" width="30" height="78" rx="8"/>'+
 '<rect class="pedal" x="404" y="66" width="86" height="56" rx="8"/><rect class="pedal" x="520" y="52" width="30" height="78" rx="8"/>'+
 '<path class="foot left" d="M70 200q22-50 44-60l6 50z"/><path class="foot" d="M160 205q30-46 60-58l8 52z"/>'+
 '<path class="foot" d="M440 205q30-46 60-58l8 52z"/>'+
 n(92,44,'A')+n(168,48,'B')+n(237,36,'C')+n(447,48,'B')+n(535,36,'C')+'</svg>'
const gears='<svg viewBox="0 0 640 200" role="img" aria-label="gears">'+
 '<path class="track" d="M70 40V160M150 40V160M230 40V160M70 100H310M310 100V160"/>'+
 [['1',70,30],['2',70,176],['3',150,30],['4',150,176],['5',230,30],['6',230,176],['R',310,176],['N',190,100]].map(([k,x,y])=>'<g class="gear"><circle cx="'+x+'" cy="'+y+'" r="15"/><text x="'+x+'" y="'+(y+5)+'">'+k+'</text></g>').join('')+
 '<path class="track" d="M470 30V180"/>'+[['P',30],['R',70],['N',110],['D',150]].map(([k,y])=>'<g class="gear"><circle cx="470" cy="'+y+'" r="15"/><text x="470" y="'+(y+5)+'">'+k+'</text></g>').join('')+'</svg>'
const lights='<svg viewBox="0 0 640 210" role="img" aria-label="lights">'+
 '<path class="body" d="M40 150V95q10-35 60-42h120q50 7 60 42v55z"/><rect class="glassArea" x="95" y="62" width="130" height="36" rx="8"/><rect class="lampW" x="54" y="108" width="50" height="16" rx="7"/><rect class="lampW" x="216" y="108" width="50" height="16" rx="7"/><rect class="lampA" x="48" y="128" width="16" height="8" rx="3"/><rect class="lampA" x="256" y="128" width="16" height="8" rx="3"/><rect class="lampF" x="80" y="140" width="22" height="7" rx="3"/><rect class="lampF" x="218" y="140" width="22" height="7" rx="3"/><rect class="wheelB" x="56" y="150" width="34" height="34" rx="6"/><rect class="wheelB" x="230" y="150" width="34" height="34" rx="6"/>'+
 '<path class="body" d="M360 150V95q10-35 60-42h120q50 7 60 42v55z"/><rect class="glassArea" x="415" y="62" width="130" height="36" rx="8"/><rect class="lampR" x="370" y="104" width="54" height="20" rx="6"/><rect class="lampR" x="536" y="104" width="54" height="20" rx="6"/><rect class="lampA" x="372" y="126" width="22" height="7" rx="3"/><rect class="lampA" x="566" y="126" width="22" height="7" rx="3"/><rect class="lampW" x="460" y="132" width="40" height="8" rx="3"/><rect class="plate" x="445" y="112" width="70" height="16" rx="2"/><rect class="wheelB" x="376" y="150" width="34" height="34" rx="6"/><rect class="wheelB" x="550" y="150" width="34" height="34" rx="6"/>'+
 '<text class="cap" x="160" y="22">AVANT · FRONT · VORNE</text><text class="cap" x="480" y="22">ARRIÈRE · REAR · HINTEN</text>'+
 n(79,98,1)+n(40,132,2)+n(91,162,3)+n(397,92,4)+n(383,146,2)+n(480,150,5)+'</svg>'
export const chapters=[
 {title:'Ta place de conducteur|Your driving seat|Dein Fahrerplatz',
  lead:'Tout ce que tu touches en conduisant, vu depuis le siège. Les numéros renvoient au schéma.|Everything you use while driving, seen from the seat. Numbers refer to the drawing.|Alles, was du beim Fahren bedienst, vom Sitz aus gesehen. Die Nummern gehören zur Zeichnung.',
  svg:cockpit,
  terms:[
   ['1','Rétroviseur intérieur|Rear-view mirror|Innenspiegel','Montre ce qui se passe derrière, à travers la lunette arrière.|Shows what is behind you through the rear window.|Zeigt durch die Heckscheibe, was hinter dir ist.'],
   ['2','Rétroviseurs extérieurs|Door mirrors|Außenspiegel','Un de chaque côté. Ils ont un angle mort : un coup d’œil par-dessus l’épaule le couvre.|One on each side. They leave a blind spot that a shoulder check covers.|Je einer links und rechts. Den toten Winkel deckt der Schulterblick ab.'],
   ['3','Volant et klaxon|Steering wheel and horn|Lenkrad und Hupe','Le volant oriente les roues avant. Le centre du volant est le klaxon, à utiliser seulement pour avertir d’un danger.|The wheel turns the front wheels. Its centre is the horn, used only to warn of danger.|Das Lenkrad lenkt die Vorderräder. In der Mitte sitzt die Hupe, nur zur Warnung vor Gefahr.'],
   ['4','Compteur de vitesse|Speedometer|Tachometer','Vitesse en km/h. En Allemagne, 50 en ville sauf panneau.|Speed in km/h. In Germany, 50 in town unless signed.|Geschwindigkeit in km/h. Innerorts 50, wenn nichts anderes angezeigt ist.'],
   ['5','Compte-tours|Rev counter|Drehzahlmesser','Régime du moteur en tours par minute. Il aide à choisir le moment de changer de rapport.|Engine speed in revolutions per minute. It tells you when to change gear.|Motordrehzahl in Umdrehungen pro Minute. Hilft beim Schalten.'],
   ['6','Commodo gauche : clignotants et feux|Left stalk: indicators and lights|Linker Hebel: Blinker und Licht','Vers le haut, clignotant droit ; vers le bas, clignotant gauche. Tiré ou poussé, il passe des feux de croisement aux feux de route.|Up for right, down for left. Pull or push to switch between dipped and main beam.|Nach oben rechts, nach unten links blinken. Ziehen oder drücken schaltet zwischen Abblend- und Fernlicht.'],
   ['7','Commodo droit : essuie-glaces|Right stalk: wipers|Rechter Hebel: Scheibenwischer','Arrêt, intermittent, rapide, et lave-glace en tirant.|Off, intermittent, fast, and washer when pulled.|Aus, Intervall, schnell, und Waschanlage durch Ziehen.'],
   ['8','Bouton des feux de détresse|Hazard light switch|Warnblinkschalter','Triangle rouge au centre du tableau de bord. Fait clignoter les quatre clignotants en cas de panne ou de bouchon soudain.|Red triangle in the middle of the dashboard. Flashes all four indicators for a breakdown or sudden queue.|Rotes Dreieck in der Mitte. Alle vier Blinker bei Panne oder plötzlichem Stau.'],
   ['9','Levier de vitesses|Gear lever|Schalthebel','Choisit le rapport. Sur une boîte manuelle, on débraye avant de le bouger.|Selects the gear. With a manual gearbox, press the clutch before moving it.|Wählt den Gang. Beim Schaltgetriebe vorher die Kupplung treten.'],
   ['10','Frein à main|Handbrake|Handbremse','Frein de stationnement. Toujours serré à l’arrêt prolongé, surtout en pente. Sur beaucoup de voitures récentes, c’est un bouton marqué P.|Parking brake. Always on when parked, especially on a slope. Many newer cars use a button marked P.|Feststellbremse. Beim Parken immer anziehen, vor allem am Hang. Oft ein Knopf mit P.'],
   ['11','Pédale d’embrayage|Clutch pedal|Kupplungspedal','Tout à gauche, pied gauche, seulement sur boîte manuelle. Enfoncée, elle sépare le moteur des roues pour démarrer, changer de rapport ou s’arrêter sans caler.|Far left, left foot, manual cars only. Pressed, it disconnects engine and wheels to start, change gear or stop without stalling.|Ganz links, linker Fuß, nur beim Schaltwagen. Getreten trennt sie Motor und Räder: zum Anfahren, Schalten und Anhalten ohne Abwürgen.'],
   ['12','Pédale de frein|Brake pedal|Bremspedal','Au milieu, pied droit. Ralentit et arrête la voiture, allume les feux stop.|In the middle, right foot. Slows and stops the car and lights the brake lights.|In der Mitte, rechter Fuß. Bremst den Wagen und schaltet die Bremsleuchten ein.'],
   ['13','Accélérateur|Accelerator|Gaspedal','Tout à droite, pied droit. Plus tu appuies, plus le moteur fournit de puissance.|Far right, right foot. The more you press, the more power the engine gives.|Ganz rechts, rechter Fuß. Je tiefer, desto mehr Leistung.'],
   ['14','Contact ou bouton Start|Ignition or Start button|Zündschloss oder Startknopf','Met le contact puis démarre le moteur. Sur boîte manuelle, embrayage enfoncé.|Switches on the ignition, then starts the engine. With a manual car, clutch pressed.|Zündung an, dann Motor starten. Beim Schaltwagen mit getretener Kupplung.']
  ]},
 {title:'Les pédales, pied par pied|The pedals, foot by foot|Die Pedale, Fuß für Fuß',
  lead:'De gauche à droite : A embrayage, B frein, C accélérateur. Le pied droit passe du frein à l’accélérateur, jamais les deux à la fois. Le pied gauche ne sert qu’à l’embrayage.|From left to right: A clutch, B brake, C accelerator. The right foot moves between brake and accelerator, never both. The left foot only works the clutch.|Von links nach rechts: A Kupplung, B Bremse, C Gas. Der rechte Fuß wechselt zwischen Bremse und Gas, nie beide zugleich. Der linke Fuß bedient nur die Kupplung.',
  svg:pedals,
  terms:[
   ['A','Embrayage (pied gauche)|Clutch (left foot)|Kupplung (linker Fuß)','Enfoncer à fond pour démarrer le moteur, passer un rapport ou s’arrêter. Relâcher doucement jusqu’au point de patinage : la voiture commence à avancer.|Press fully to start, change gear or stop. Release slowly to the biting point, where the car starts to move.|Zum Starten, Schalten und Anhalten ganz durchtreten. Langsam bis zum Schleifpunkt kommen lassen: Der Wagen setzt sich in Bewegung.'],
   ['B','Frein (pied droit)|Brake (right foot)|Bremse (rechter Fuß)','Appuyer progressivement. En urgence, frein et embrayage à fond en même temps : l’ABS garde la direction.|Press progressively. In an emergency, brake and clutch fully together: ABS keeps you steering.|Gefühlvoll treten. Im Notfall Bremse und Kupplung gleichzeitig voll: Das ABS hält die Lenkfähigkeit.'],
   ['C','Accélérateur (pied droit)|Accelerator (right foot)|Gaspedal (rechter Fuß)','Doser avec la cheville. Au démarrage sur boîte manuelle, un peu d’accélérateur pendant que l’embrayage remonte.|Meter it with your ankle. When moving off in a manual, add a little while the clutch comes up.|Mit dem Sprunggelenk dosieren. Beim Anfahren etwas Gas geben, während die Kupplung kommt.']
  ]},
 {title:'Boîte manuelle ou automatique|Manual or automatic|Schaltgetriebe oder Automatik',
  lead:'À gauche, la grille d’une boîte manuelle à 6 rapports. À droite, le sélecteur d’une boîte automatique.|Left, the gate of a six-speed manual. Right, the selector of an automatic.|Links die Schaltkulisse eines Sechsganggetriebes, rechts der Wählhebel einer Automatik.',
  svg:gears,
  terms:[
   ['M','Boîte manuelle|Manual gearbox|Schaltgetriebe','Trois pédales. Tu choisis toi-même le rapport : 1 pour démarrer, puis 2, 3… en accélérant. N est le point mort, R la marche arrière. L’examen passé sur boîte manuelle permet de conduire les deux.|Three pedals. You pick the gear yourself: 1 to move off, then 2, 3… as speed rises. N is neutral, R is reverse. Passing the test in a manual lets you drive both.|Drei Pedale. Du wählst den Gang selbst: 1 zum Anfahren, dann 2, 3… N ist Leerlauf, R Rückwärtsgang. Mit der Prüfung auf Schaltwagen darfst du beides fahren.'],
   ['A','Boîte automatique|Automatic gearbox|Automatikgetriebe','Deux pédales seulement, frein et accélérateur, au pied droit. P stationnement, R arrière, N neutre, D marche avant. Pied sur le frein pour sortir de P.|Only two pedals, brake and accelerator, right foot. P park, R reverse, N neutral, D drive. Foot on the brake to leave P.|Nur zwei Pedale, Bremse und Gas, rechter Fuß. P Parken, R Rückwärts, N Neutral, D Fahren. Zum Verlassen von P die Bremse treten.'],
   ['B197','Code 197 en Allemagne|Code 197 in Germany|Schlüsselzahl 197','Si tu passes l’examen sur automatique, une formation de 10 leçons sur manuelle et un test d’auto-école permettent d’éviter la restriction « automatique seulement ».|If you take the test in an automatic, 10 manual lessons and a short driving school check avoid the automatic-only restriction.|Wer auf Automatik prüft, vermeidet mit 10 Stunden Schaltwagen und einer Testfahrt in der Fahrschule die Beschränkung auf Automatik.']
  ]},
 {title:'Les feux et ce qu’ils disent|Lights and what they say|Die Beleuchtung',
  lead:'Les feux servent à voir et à être vu. Les numéros renvoient au schéma.|Lights help you see and be seen. Numbers refer to the drawing.|Licht dient zum Sehen und Gesehenwerden. Die Nummern gehören zur Zeichnung.',
  svg:lights,
  terms:[
   ['1','Feux de croisement et feux de route|Dipped and main beam|Abblendlicht und Fernlicht','Croisement : la nuit, sous la pluie, dans un tunnel. Route : hors agglomération quand personne ne vient en face ni devant toi, car ils éblouissent.|Dipped: at night, in rain, in tunnels. Main beam: outside town when nobody is ahead or oncoming, because it dazzles.|Abblendlicht: nachts, bei Regen, im Tunnel. Fernlicht: außerorts, wenn niemand vor dir oder entgegen kommt, denn es blendet.'],
   ['2','Clignotants|Indicators|Blinker','Annoncent un changement de direction ou de voie, à temps et avant la manœuvre.|Announce a turn or lane change, in good time, before you move.|Kündigen Abbiegen oder Spurwechsel rechtzeitig vor dem Manöver an.'],
   ['3','Feux antibrouillard|Fog lights|Nebelscheinwerfer','À l’avant par brouillard, neige ou forte pluie. Le feu arrière de brouillard seulement si la visibilité est inférieure à 50 m, vitesse 50 km/h au plus.|Front ones in fog, snow or heavy rain. Rear fog light only below 50 m visibility, then 50 km/h at most.|Vorne bei Nebel, Schnee oder starkem Regen. Nebelschlussleuchte nur unter 50 m Sicht, dann höchstens 50 km/h.'],
   ['4','Feux stop|Brake lights|Bremsleuchten','S’allument dès que tu freines pour prévenir ceux qui suivent.|Come on whenever you brake to warn those behind.|Leuchten bei jedem Bremsen und warnen den Hintermann.'],
   ['5','Feu de recul|Reversing light|Rückfahrscheinwerfer','Blanc, s’allume en marche arrière.|White, comes on in reverse.|Weiß, leuchtet im Rückwärtsgang.']
  ]},
 {title:'Les commandes dans le simulateur|Controls in the simulator|Bedienung im Simulator',
  lead:'Chaque commande réelle a une touche. Sur écran tactile, les mêmes boutons sont affichés autour de la route.|Each real control has a key. On a touch screen the same buttons sit around the road.|Jedes echte Bedienelement hat eine Taste. Auf dem Touchscreen liegen die gleichen Knöpfe um die Straße.',
  svg:'',
  terms:[
   ['E','Embrayage|Clutch|Kupplung','Maintenir enfoncé.|Hold down.|Gedrückt halten.'],
   ['Z · S','Accélérateur · frein|Accelerator · brake|Gas · Bremse','Flèches haut et bas aussi.|Up and down arrows too.|Auch Pfeil hoch und runter.'],
   ['Q · D','Volant|Steering|Lenken','Flèches gauche et droite aussi.|Left and right arrows too.|Auch Pfeil links und rechts.'],
   ['1-6 · N · R','Rapports · point mort · arrière|Gears · neutral · reverse|Gänge · Leerlauf · Rückwärts',''],
   ['A · F','Clignotant gauche · droit|Left · right indicator|Blinker links · rechts',''],
   ['V','Feux de détresse|Hazard lights|Warnblinker',''],
   ['L','Feux : auto, croisement, route, éteints|Lights: auto, dipped, main, off|Licht: Auto, Abblend, Fern, aus',''],
   ['K','Klaxon|Horn|Hupe','Maintenir.|Hold.|Halten.'],
   ['P','Essuie-glaces|Wipers|Scheibenwischer',''],
   ['M · B','Contact · démarreur|Ignition · starter|Zündung · Anlasser',''],
   ['Espace','Frein à main|Handbrake|Handbremse',''],
   ['W · X','Regard à gauche · à droite|Look left · right|Blick links · rechts','']
  ]}
]
export const quiz=[
 ['Avec quel pied appuies-tu sur l’embrayage ?|Which foot works the clutch?|Mit welchem Fuß trittst du die Kupplung?',['Le gauche|The left|Den linken','Le droit|The right|Den rechten','Les deux|Both|Beide']],
 ['Dans quel ordre sont les pédales, de gauche à droite ?|What is the pedal order, left to right?|Welche Reihenfolge haben die Pedale von links nach rechts?',['Embrayage, frein, accélérateur|Clutch, brake, accelerator|Kupplung, Bremse, Gas','Frein, embrayage, accélérateur|Brake, clutch, accelerator|Bremse, Kupplung, Gas','Accélérateur, frein, embrayage|Accelerator, brake, clutch|Gas, Bremse, Kupplung']],
 ['Combien de pédales a une voiture automatique ?|How many pedals does an automatic have?|Wie viele Pedale hat ein Automatikwagen?',['Deux|Two|Zwei','Trois|Three|Drei','Une|One|Eins']],
 ['Que fait l’embrayage enfoncé ?|What does a pressed clutch do?|Was bewirkt die getretene Kupplung?',['Il sépare le moteur des roues|It disconnects engine and wheels|Sie trennt Motor und Räder','Il freine les roues arrière|It brakes the rear wheels|Sie bremst die Hinterräder','Il allume les feux|It switches on the lights|Sie schaltet das Licht ein']],
 ['Comment s’appelle le clignotant en allemand ?|What is the German word for indicator?|Wie heißt der Fahrtrichtungsanzeiger umgangssprachlich?',['Blinker|Blinker|Blinker','Hupe|Hupe|Hupe','Spiegel|Spiegel|Spiegel']],
 ['Que signifie la position P d’une boîte automatique ?|What does P mean on an automatic?|Was bedeutet P beim Automatikgetriebe?',['Stationnement|Park|Parken','Puissance|Power|Leistung','Point mort|Neutral|Leerlauf']],
 ['Quand utilises-tu les feux de route ?|When do you use main beam?|Wann nutzt du das Fernlicht?',['Hors agglomération, sans personne devant ni en face|Outside town with nobody ahead or oncoming|Außerorts, wenn niemand vor dir oder entgegen kommt','En ville la nuit|In town at night|Nachts in der Stadt','Dans un bouchon|In a queue|Im Stau']],
 ['À quoi sert le compte-tours ?|What is the rev counter for?|Wofür ist der Drehzahlmesser?',['À voir le régime du moteur|To show engine speed|Er zeigt die Motordrehzahl','À voir la vitesse|To show road speed|Er zeigt die Geschwindigkeit','À voir le carburant|To show fuel|Er zeigt den Tankinhalt']],
 ['Quel bouton fait clignoter les quatre clignotants ?|Which switch flashes all four indicators?|Welcher Schalter lässt alle vier Blinker blinken?',['Le triangle rouge des feux de détresse|The red hazard triangle|Das rote Warnblinkdreieck','Le levier droit|The right stalk|Der rechte Hebel','Le klaxon|The horn|Die Hupe']],
 ['Que regardes-tu pour couvrir l’angle mort ?|How do you cover the blind spot?|Wie deckst du den toten Winkel ab?',['Par-dessus l’épaule|Over your shoulder|Mit dem Schulterblick','Dans le rétroviseur intérieur|In the rear-view mirror|Im Innenspiegel','Sur le compteur|On the speedometer|Auf dem Tacho']],
 ['Quel pied sert au frein ?|Which foot brakes?|Mit welchem Fuß bremst du?',['Le droit|The right|Den rechten','Le gauche|The left|Den linken','Les deux|Both|Beide']],
 ['Comment s’appelle le frein à main en allemand ?|German word for handbrake?|Wie heißt die Feststellbremse noch?',['Handbremse|Handbremse|Handbremse','Gaspedal|Gaspedal|Gaspedal','Kupplung|Kupplung|Kupplung']]
]
export function vehicleIntro({state,save,t,btn,shell,eyebrow,overview,locale}){
 const done=()=>state.intro??={}
 const back=()=>btn('‹ '+t('Le cours|The course|Der Kurs'),overview,'back')
 const german=s=>s.split('|')[2]
 function entry(){
  const ok=Object.values(done()).filter(Boolean).length
  return btn('<span class="guideCover introCover">'+pedals+'</span><span>'+eyebrow(t('Débutant|Beginner|Einstieg')+' · '+ok+' / '+quiz.length)+'<strong>'+t('Le vocabulaire de la voiture|Car vocabulary|Fahrzeugwortschatz')+' →</strong></span>',()=>open(0),'guideEntry')
 }
 function open(i){
  const c=chapters[i]
  shell(back()+'<div class="sheet intro">'+eyebrow(t('Einführung · le vocabulaire de la voiture|Einführung · car vocabulary|Einführung · Fahrzeugwortschatz')+' · '+(i+1)+' / '+chapters.length)+
   '<nav class="eduBtns">'+chapters.map((d,j)=>btn((j+1)+'. '+t(d.title),()=>open(j),j===i?'active':'','aria-pressed="'+(j===i)+'"')).join('')+'</nav>'+
   '<h1>'+t(c.title)+'</h1><p>'+t(c.lead)+'</p>'+(c.svg?'<figure class="introFig">'+c.svg+'</figure>':'')+
   '<dl class="introTerms">'+c.terms.map(([k,term,text])=>'<div><dt><kbd>'+k+'</kbd> '+t(term)+(locale()!=='de'?' <b lang="de">'+german(term)+'</b>':'')+'</dt>'+(text?'<dd>'+t(text)+'</dd>':'')+'</div>').join('')+'</dl>'+
   '<div class="eduBtns">'+(i?btn('‹ '+t('Précédent|Previous|Zurück'),()=>open(i-1)):'')+(i+1<chapters.length?btn(t('Suivant|Next|Weiter')+' →',()=>open(i+1),'primary'):'')+btn(t('Quiz du vocabulaire|Vocabulary quiz|Wortschatz-Quiz')+' · '+quiz.length,()=>ask(0,[]),i+1<chapters.length?'':'primary')+'</div></div>')
 }
 function ask(i,miss,pick=null,order=null){
  if(i===quiz.length){
   shell(back()+'<div class="sheet">'+eyebrow(t('Quiz du vocabulaire|Vocabulary quiz|Wortschatz-Quiz'))+'<h1>'+(quiz.length-miss.length)+' / '+quiz.length+'</h1>'+
    (miss.length?'<ul>'+miss.map(j=>'<li>'+t(quiz[j][0])+' · <b>'+t(quiz[j][1][0])+'</b></li>').join('')+'</ul>':'<p>'+t('Tout est juste. Tu peux passer aux leçons.|All correct. You are ready for the lessons.|Alles richtig. Weiter zu den Lektionen.')+'</p>')+
    '<div class="eduBtns">'+btn(t('Recommencer|Try again|Nochmal'),()=>ask(0,[]),'primary')+btn(t('Relire le cours|Read again|Nochmal lesen'),()=>open(0))+'</div></div>');return
  }
  const [q,opts]=quiz[i],ord=order||opts.map((_,j)=>j).sort(()=>Math.random()-.5)
  const choose=j=>{if(pick!==null)return;done()[i]=j===0;save();ask(i,j===0?miss:[...miss,i],j,ord)}
  shell(back()+'<div class="sheet">'+eyebrow(t('Quiz du vocabulaire|Vocabulary quiz|Wortschatz-Quiz')+' · '+(i+1)+' / '+quiz.length)+'<h2>'+t(q)+'</h2><div class="options">'+
   ord.map(j=>btn((pick!==null&&j===0?'✓ ':pick===j?'× ':'')+t(opts[j]),()=>choose(j),'answer'+(pick!==null?(j===0?' right':j===pick?' wrong':''):''),pick!==null?'disabled':'')).join('')+'</div>'+
   (pick!==null?btn(t('Suite|Next|Weiter')+' →',()=>ask(i+1,miss),'primary introNext'):'')+'</div>')
 }
 return {entry,open}
}
