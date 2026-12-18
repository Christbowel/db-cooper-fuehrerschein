import {tracks} from './drives.js'
// A beat is a target, a short explanation, a diagram and an optional drill.
// Each drill uses the same logical keys as the simulator, without driving it.
export const inputs={
 m:['M','Contact'],e:['E','Embrayage'],b:['B','Démarreur'],' ':['Espace','Frein à main'],
 z:['Z','Accélérateur'],s:['S','Frein'],q:['Q','Gauche'],d:['D','Droite'],
 f:['F','Clignotant droit'],a:['A','Clignotant gauche'],w:['W','Regard à gauche'],x:['X','Regard à droite'],
 1:['1','Première'],2:['2','Deuxième'],3:['3','Troisième'],4:['4','Quatrième'],5:['5','Cinquième'],
 n:['N','Point mort'],r:['R','Marche arrière']
}
const contact=['Mets le contact','Au point mort, le frein à main est serré. Mets le contact avec M. Les voyants s’allument et le moteur reste silencieux.','key','m']
const crank=['Écoute le moteur','Enfonce l’embrayage à fond avec E. Garde-le enfoncé, appuie sur B et attends que le compte-tours se stabilise au ralenti.','rpm','eb']
const first=['Passe la première','Garde E enfoncée. Appuie sur 1 ou touche la case en haut à gauche de la grille. Vérifie que le chiffre 1 remplace le N.','gear1','e1']
const ignite=['Prépare le départ','Mets le contact. Débraye à fond et garde la pédale enfoncée pendant que tu actionnes le démarreur. Attends le ralenti.','rpm','meb']
const look=['Vérifie à gauche','Observe le rétroviseur, puis maintiens W pour regarder à gauche. Sur écran tactile, glisse le doigt vers la droite sur le pare-brise. Reviens face à la route.','look','w']
const left=['Annonce ton décalage','Quand tu as trouvé un espace suffisant, active le clignotant gauche avant de franchir la ligne. Vérifie à nouveau que la voie est libre.','left','a']
const fullStop=['Termine au point mort','À l’arrêt, garde le frein et l’embrayage enfoncés. Passe au point mort avec N. Relâche l’embrayage en maintenant le frein.','gearN','sen']
const steerLeft=['Rejoins la voie','Si la voie est libre, donne une brève impulsion à gauche. Redresse à droite, puis relâche les deux commandes pour rouler parallèle aux lignes.','lane','qd']
export const guides=[
 [contact,crank,first,
 ['Libère les roues','Reste débrayé, vérifie que la voie est libre et desserre le frein à main avec Espace. Le voyant de stationnement s’éteint.','park','e '],
 ['Trouve le point de patinage','Accélère légèrement avec Z. Relâche E, le jeu remonte progressivement la pédale. Quand la voiture avance, maintiens les gaz pour parcourir 20 m en première.','bite','z']],
 [['Prends de l’élan','Tu roules déjà en première à environ 12 km/h. Appuie doucement sur Z jusqu’à environ 20 km/h.','speed20','z'],
 ['Passe la deuxième','Relâche Z. Enfonce E à fond, puis sélectionne 2 en bas à gauche du levier. Garde E enfoncée pendant le changement.','gear2','e2'],
 ['Stabilise ton allure','Relâche E puis reprends un peu de gaz. Reste entre 24 et 30 km/h pendant au moins 1,4 seconde.','speed27','z']],
 [['Repère la ligne','Tu arrives en deuxième. Vise un arrêt juste avant la bande blanche. La distance restante apparaît dans les conseils de conduite.','stop',''],
 ['Freine progressivement','Lève le pied, puis freine avec S. Débraye avant que le régime ne tombe trop bas. Arrête-toi à moins de 3 m de la ligne, sans la dépasser.','brake','se'],fullStop],
 [ignite,first,
 ['Garde le frein à main','Accélère doucement, puis relâche E en gardant Z. Dans cette leçon, la pédale s’arrête au repère jaune pour t’aider à sentir le point de patinage.','bite','z'],
 ['Monte sans reculer','Quand le moteur prend la charge, desserre le frein à main avec Espace en gardant les gaz. Avance de 15 m en première. Un recul de plus de 50 cm arrête l’exercice.','hill',' ']],
 [ignite,
 ['Sélectionne R','À l’arrêt, garde l’embrayage enfoncé et choisis R à gauche de la grille. La caméra arrière s’ouvre. Vérifie les abords avant de reculer.','gearR','er'],
 ['Recule au ralenti','Desserre le frein à main, puis laisse remonter l’embrayage. Recule droit, sans accélérer, jusqu’au centre de la zone entre les cônes.','reverse',' '],
 ['Immobilise la voiture','Au centre, débraye et freine doucement. Une fois immobile, passe au point mort et serre le frein à main.','park','esn ']],
 [['Réduis l’allure','Tu roules en troisième à environ 32 km/h. Relâche les gaz et laisse la vitesse baisser vers 24 km/h.','speed24',''],
 ['Descends en deuxième','Maintiens E, puis appuie sur 2. La deuxième se trouve en bas à gauche du levier.','gear2','e2'],
 ['Retrouve une allure stable','Relâche E en douceur. Dose les gaz par petites pressions pour rester en deuxième entre 18 et 24 km/h pendant 1,5 seconde.','speed21','z']],
 [['Regarde loin devant','Tu es déjà en deuxième à 25 km/h. Vise le centre de la voie de droite. Laisse le volant au centre tant que tu es bien aligné.','straight',''],
 ['Corrige par petites touches','Si la voiture dévie, corrige avec Q ou D, puis relâche. Sur mobile, fais glisser doucement le volant.','wheel','qd'],
 ['Tiens sur 70 mètres','Dose les gaz par petites pressions. Seuls les mètres parcourus entre 20 et 30 km/h comptent dans cet exercice.','speed25','z']],
 [['Attends le signal','Tu roules en deuxième. Maintiens environ 30 km/h sans freiner. Le message rouge et un signal sonore annoncent le freinage.','speed30','z'],
 ['Réagis au signal','Dès que « FREINE ET DÉBRAYE » apparaît, relâche les gaz. Appuie ensemble sur S et E. Dans cette leçon, le frein est automatiquement à fond.','emergency','se'],
 ['Garde les deux pédales','Maintiens le frein et l’embrayage jusqu’à l’arrêt complet, en restant à droite. Le jeu mesure la réaction et la distance sur les 15 m disponibles.','brake','se']],
 [['Approche au rouge','Tu arrives en deuxième. Relâche les gaz et freine progressivement. Vise la bande blanche près du feu.','red','s'],
 ['Marque l’arrêt','Débraye et maintiens le frein. Immobilise la voiture à moins de 4 m de la ligne avant le passage au vert. À l’arrêt, engage la première, pédale enfoncée.','gear1','se1'],
 ['Repars au vert','Attends le vert et vérifie que le carrefour est libre. Relâche le frein, accélère doucement et laisse remonter l’embrayage. Traverse tout droit.','green','z']],
 [['Préviens à droite','Tu approches en deuxième. Regarde le rétroviseur et active le clignotant droit avec F avant d’entrer dans le carrefour.','right','f'],
 ['Vérifie le côté droit','Regarde à droite avec X ou glisse vers la gauche sur le pare-brise. Vérifie le feu, les cyclistes et les piétons. Garde une allure inférieure à 23 km/h.','lookR','x'],
 ['Suis le virage','Quand le passage est libre, tourne à droite avec D. Relâche progressivement, puis stabilise la voiture sur la droite de la Kasinostraße.','turnR','d']],
 [['Annonce à gauche','Active le clignotant gauche avec A avant le carrefour. Approche à moins de 23 km/h pour cet exercice.','left','a'],
 ['Laisse passer','Contrôle à gauche puis regarde devant. Respecte le feu et laisse passer les véhicules en face, les cyclistes et les piétons. Freine et débraye si tu dois t’arrêter.','look','w'],
 ['Prends la bonne voie','Quand la voie est libre, traverse le carrefour en tournant à gauche avec Q. Redresse puis reste à droite du marquage central de la nouvelle rue.','turnL','q']],
 [look,left,steerLeft,
 ['Aligne la voiture','Garde une allure d’au moins 50 km/h dans cet exercice. Reste au milieu de la nouvelle voie, roues droites, pendant 1,2 seconde.','speed60','z']],
 [['Adapte ta vitesse','Tu es en troisième sur la bretelle. Accélère pour rejoindre le flot de circulation. Le seuil de cette leçon est de 55 km/h avant de franchir la ligne.','speed60','z'],look,left,steerLeft],
 [['Annonce la sortie','Tu arrives à 80 km/h en cinquième. Contrôle le côté droit, puis mets le clignotant droit avant le début de la sortie.','right','xf'],
 ['Ralentis dans la sortie','Reste dans la voie de droite. Relâche les gaz et freine pour atteindre 70 km/h, puis 50 km/h dans la zone suivante.','speed50','s'],
 ['Suis le rétrécissement','À allure réduite, débraye et passe la quatrième, puis relâche la pédale. Suis la courbe de la voie de sortie et termine à 50 km/h ou moins.','exit','e4']],
 [ignite,
 ['Quitte le centre','Garde E enfoncée et passe la première. Desserre le frein à main, mets un peu de gaz et relâche E. Suis la Rheinstraße tout droit.','gear1','1 z'],
 ['Respecte la signalisation','Surveille les limitations et les feux. Adapte les rapports et reste à droite. Trois fautes, un feu rouge franchi, un choc ou un contresens arrêtent l’essai.','red',''],
 ['Prépare l’insertion','Sur la bretelle, regarde dans les rétroviseurs, contrôle à gauche et signale. Laisse passer les autres véhicules.','look','wa'],
 ['Rejoins l’A5','Quand la voie est libre, insère-toi à gauche et stabilise-toi à plus de 55 km/h pour valider cet examen blanc du jeu.','lane','qd']],
 [ignite,first,
 ['Annonce ton départ','Active le clignotant gauche avec A. Il prévient les autres, mais ne te donne aucune priorité.','left','a'],
 ['Regarde par-dessus l’épaule','Contrôle le rétroviseur, puis l’angle mort gauche avec W. Un cycliste ou une voiture peut arriver de derrière.','look','w'],
 ['Quitte le bord','Desserre le frein à main avec Espace, trouve le point de patinage et rejoins la voie de droite en douceur jusqu’à 15 km/h.','lane',' z']],
 [['Zone 30','Tu roules en deuxième dans une rue résidentielle. Reste sous 30 km/h. Au-delà d’une seconde, l’exercice s’arrête.','speed30','z'],
 ['Arrêt complet','Avant le Stop, freine et débraye. Immobilise la voiture avant la ligne pendant au moins une demi-seconde.','stop','se'],
 ['Regarde des deux côtés','À l’arrêt, regarde à gauche avec W puis à droite avec X. Passe la première, pédale enfoncée.','look','wx1'],
 ['Traverse le carrefour','Relâche le frein, accélère doucement et traverse tout droit en restant à droite.','green','z']],
 [['Annonce l’arrêt','Active le clignotant droit avec F pour prévenir les véhicules qui te suivent.','right','f'],
 ['Contrôle à droite','Regarde l’angle mort droit avec X. Un cycliste peut longer le trottoir.','lookR','x'],
 ['Rapproche-toi du trottoir','Décale-toi doucement à droite, freine et débraye. Arrête-toi avant les 5 derniers mètres qui précèdent le carrefour.','exit','ds'],
 ['Sécurise la voiture','À l’arrêt, passe au point mort avec N et serre le frein à main avec Espace.','park','n ']],
 [['Repère la voiture de devant','Tu roules en cinquième dans la voie de droite de l’A5. Une voiture te précède à environ 90 km/h.','speed90','z'],
 ['La moitié du compteur','À 90 km/h, garde au moins 45 m. Les balises au bord de la route sont espacées de 50 m.','speed50',''],
 ['Anticipe les freinages','Si la voiture de devant ralentit, lève le pied tôt puis freine doucement. Reste dans ta voie pendant 16 secondes.','brake','s']],
 [first,
 ['Démarre en douceur','Desserre le frein à main et accélère modérément en relâchant progressivement l’embrayage.','bite',' z'],
 ['Change tôt','Vers 2 000 tr/min, lève le pied, débraye et passe le rapport suivant. Au-delà de 2 800 tr/min embrayé, l’exercice s’arrête.','rpm','e2'],
 ['Stabilise en quatrième','Monte jusqu’en quatrième et garde 45 à 65 km/h pendant 2 secondes.','gear4','e4']]
]
const leave=['Quitte le stationnement','Passe la première. Mets le clignotant gauche avec A, regarde par-dessus l’épaule avec W, puis desserre le frein à main et rejoins la voie.','look','1aw ']
const arrive=['Gare-toi à l’arrivée','Dans les 60 derniers mètres, ralentis, arrête-toi à droite, passe au point mort et serre le frein à main.','park','n ']
const focus={
 signal:['Clignote avant chaque virage','Chaque virage annoncé doit être signalé au moins 30 m avant. Un oubli coûte une faute.','turnR','f'],
 look:['Regarde avant de tourner','Avant de tourner à droite, regarde à droite avec X. Avant de tourner à gauche, regarde à gauche avec W.','lookR','xw'],
 strict:['Tiens la limitation','La tolérance est réduite à 3 km/h. Lis les panneaux et anticipe les changements de limitation.','speed30',''],
 halt:['Arrête-toi à la demande','Trois arrêts sont annoncés en chemin. Arrête-toi à droite, attends l’arrêt complet, puis repars avec clignotant et regard.','stop','s'],
 map:['Lis la carte','Il n’y a plus d’indication écrite. La ligne bleue de la carte trace l’itinéraire. Ouvre la grande carte si tu hésites.','lane',''],
 smooth:['Conduis en souplesse','Anticipe les arrêts et freine progressivement. Un freinage brusque ou un à-coup d’embrayage compte comme une faute.','brake','s'],
 eco:['Change tôt','Passe le rapport supérieur vers 2 000 tr/min et ne dépasse pas 2 500 tr/min embrayé.','rpm','e2'],
 distance:['Garde tes distances','Au-delà de 30 km/h, garde au moins la moitié du compteur en mètres derrière la voiture de devant.','speed50',''],
 exam:['Conditions d’examen','L’examinateur annonce seulement la direction. Feu rouge, sens interdit ou excès de 20 km/h arrêtent l’épreuve.','turnR','']
}
const plain=['Suis l’itinéraire','Les indications en haut de l’écran annoncent chaque virage. Mets le clignotant avant de tourner et ralentis avant le carrefour.','turnR','f']
for(const t of tracks){
 const keys=Object.keys(t.rules).filter(k=>focus[k])
 guides.push([ignite,leave,...(keys.length?keys.slice(0,2).map(k=>focus[k]):[plain]),arrive])
}
export const starts=['À l’arrêt','12 km/h · 1ʳᵉ','29 km/h · 2ᵉ','En côte · à l’arrêt','À l’arrêt','32 km/h · 3ᵉ','25 km/h · 2ᵉ','31 km/h · 2ᵉ','28 km/h · 2ᵉ','17 km/h · 2ᵉ','17 km/h · 2ᵉ','65 km/h · 4ᵉ','52 km/h · 3ᵉ','80 km/h · 5ᵉ','À l’arrêt','À l’arrêt · bord droit','25 km/h · 2ᵉ','30 km/h · 3ᵉ','90 km/h · 5ᵉ','À l’arrêt · moteur tournant',...tracks.map(()=>'À l’arrêt · moteur coupé')]
