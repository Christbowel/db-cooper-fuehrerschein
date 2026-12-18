# D.B. Cooper Führerschein

Simulateur de conduite à boîte manuelle créé par Christ Bowel. La version 14 comprend 42 leçons, 164 étapes de tutoriel et 12 véhicules. La conduite libre permet d’explorer Darmstadt ou de s’entraîner sur le circuit de la Riviera.

**[Publier sur GitHub Pages avec ton sous-domaine IONOS](PUBLICATION.md)**

## Jouer sur ton ordinateur

Depuis la racine du dépôt, lance un serveur HTTP local avec Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Ouvre [le simulateur](http://127.0.0.1:8000/) dans un navigateur récent. Utilise le mode paysage sur téléphone pour profiter des rétroviseurs latéraux.

## Nouveautés de la V14

Dans **Learn die Theorie → Parcours**, la théorie est organisée en 3 parcours et 11 rooms. Chaque room commence par un syllabus (objectifs, lectures, vocabulaire allemand), puis propose des tâches à réponse libre. Une réponse juste rapporte des points, un indice divise le gain par deux. Chaque room se termine par une étude de cas : écris ton analyse avant de lire celle du moniteur. L'**Appel à froid** pose 5 questions, avec 30 secondes pour chacune. Un certificat imprimable récapitule les rooms terminées.

Les leçons 21 à 42 sont des parcours complets dans le vrai réseau de Darmstadt (96 km de rues) : de 0,8 à 9 km chacun, 74 km au total. Démarrage moteur coupé, départ du bord, guidage virage par virage, stationnement à l'arrivée. L'évaluation est continue : vitesse selon la rue, feux, sens interdit, clignotant à chaque virage, et selon la leçon contrôle avant de tourner, arrêts demandés, souplesse, régime moteur et distance de sécurité. Certaines leçons se font sous la pluie, à la tombée de la nuit, ou avec la carte seule. La dernière est un examen blanc de 9 km. Le pilote automatique des tests met 3 h 18 pour les 22 parcours, sans faute éliminatoire.

Une sortie de route ne termine plus le trajet. La voiture est repoussée, un bruit de choc retentit et une faute est comptée. Trois chocs arrêtent un parcours noté. Un véhicule de la circulation qui se rabat sur toi n'est pas compté comme ta faute. Quinze culs-de-sac du modèle de Darmstadt sont raccordés à la rue voisine et les chaussées ont été recalculées dans Blender.

Cinq leçons de perfectionnement s'ajoutent au circuit d'école : partir du bord, Stop en zone 30, s'arrêter au bord, distance de sécurité sur l'A5 et montée des rapports à bas régime.

La minicarte montre les bâtiments, trottoirs, marquages, feux et noms de rues. À Darmstadt, elle dessine les toitures, parcs, arbres et voies ferrées du modèle. Sur la grande carte du circuit d'école, **Zoom sur le quartier** et **Voir toute la ville** alternent entre les deux échelles.

Le quartier du circuit d'école a des trottoirs jusqu'aux façades, une place autour de la colonne au bout de la Rheinstraße, des carrefours en T fermés, des abribus, potelets et arceaux à vélo modélisés dans Blender (`engine/coachwork.py`).

## Nouveautés de la V13

Dans **Conduite libre**, sélectionne **Darmstadt après la pluie**. Le jeu conserve le véhicule choisi et te place sur la Rheinstraße, côté Luisenplatz. Change de caméra avec C. Pour les autres points de départ, choisis **Heure bleue**. Les conditions humides réduisent l’adhérence. Les feux avant se déclenchent au contact dans ce mode.

Les rues de Darmstadt conservent le relief et les volumes géographiques de la V12. Les profils de fenêtres, les balcons, les roues et les détails de voirie viennent de Blender. Les types de façade, la lumière et les matériaux sont des interprétations. La maquette ne reproduit pas toutes les façades réelles et ne contient aucune image Google Earth. Le niveau de détail varie avec la distance. WebGL utilise les reflets planaires sur chaussée humide à Darmstadt. Le moteur de secours WebAssembly utilise les pixels visibles à l’écran et peut réduire sa résolution pendant le trajet.

Dans **Learn die Theorie**, ouvre **Apprendre les panneaux** ou **Reconnaître les voyants**. Cherche un nom dans les trois langues, par exemple « céder », « Vorfahrt » ou « give way », puis lis les fiches et essaie le quiz visuel. La lecture audio allemande dépend du navigateur et des voix installées. L’avancement des fiches est conservé séparément de celui des examens et des leçons.

Les 46 panneaux et 18 témoins sont des illustrations pédagogiques locales. Les liens externes permettent de comparer des exemples. Les résultats Google Images peuvent changer et ne font pas autorité. Pour ton véhicule, suis sa notice. Les symboles, couleurs et consignes peuvent varier selon le modèle.

## Vérifier le programme du permis B

Ouvre **Learn die Theorie → Programme du permis B**. Les filtres séparent le tronc commun, le complément B et les rubriques partielles. Ouvre un chapitre pour accéder à ses cours ou pratiquer les questions associées. La V12 conserve les enregistrements locaux de la V11 sur la même origine et le même navigateur.

[Consulter les 65 correspondances et les limites de cette évaluation](COUVERTURE.md). Le chiffre de 92,3 % correspond aux 60 rubriques traitées dans cette grille interne. Il n’indique pas une proportion de questions de l’examen officiel.

## Apprendre la théorie du permis B

**Learn die Theorie → Cours** suit le programme officiel en 14 leçons (aptitude, facteur humain, permis et points, routes, priorités, panneaux, usagers vulnérables, vitesse et distances, dépassement, arrêt et panne, éclairage et accident, aides à la conduite, technique, physique et remorque). Chaque leçon donne ses objectifs, un cours par section, les points clés à retenir, une vérification par section et un test final.

Le cours contient 377 questions rédigées et 200 questions générées : 120 carrefours dessinés (priorité à droite, panneaux 205, 206, 301, 306, tourne-à-gauche), 50 calculs de distance d'arrêt et 30 cas de remorque. Chaque question porte la référence du sous-chapitre du catalogue officiel qu'elle travaille. Les textes sont originaux, pas ceux du catalogue.

La maîtrise est mesurée, pas seulement la lecture. Une question ratée revient après 10 minutes, une question réussie après 1, 3, 7, 16 puis 35 jours. Elle est acquise à partir du troisième palier. Tu es prêt quand chaque leçon est maîtrisée à 90 %, 80 % des questions sont acquises et les 5 derniers examens blancs sont réussis.

**Theorieprüfung** tire 20 questions générales et 10 de spécialité B pour 110 points. La classification et les poids individuels sont propres à ce simulateur. Une réponse partielle ou manquante coûte tous les points de la question. Un total supérieur à 10 points de faute ou deux erreurs à 5 points entraînent l’échec. Tu peux reprendre un examen interrompu et consulter le corrigé après la remise de la copie.

**Ma progression** réunit le carnet d’erreurs, les révisions espacées, les 20 derniers résultats d’examen et les deux compteurs de conduite. Révision après 10 minutes en cas d’erreur, puis à 1, 3, 7, 14 et 30 jours selon les réussites. Une réponse déclarée incertaine revient le lendemain si elle est juste.

Les cours fonctionnent localement. Les liens externes nécessitent Internet. Les documents anciens servent d’exemples. Vérifie les règles et le programme avec ton auto-école.

- [Démonstration officielle TÜV / DEKRA en français](https://fahrerlaubnis.tuev-dekra.de/demos/F/B/)
- [Barème du permis allemand, FeV, annexe 7](https://www.gesetze-im-internet.de/fev_2010/anlage_7.html)
- [Règles de circulation, StVO](https://www.gesetze-im-internet.de/stvo_2013/)
- [Panneaux allemands, ADAC, PDF](https://assets.adac.de/image/upload/v1741011782/ADAC-eV/KOR/Text/PDF/verkehrszeichen-adac-bro_gf82m1.pdf)
- [Exemple de cahier d’exercices DEGENER, PDF](https://www.degener.de/fileadmin/medien/Produkte/Leseproben/11137-leseprobe-degener-workbook-360.pdf)
- [Extrait d’annales d’entraînement Markt + Technik de 2022, PDF](https://static.mut.de/media/catalog/product/file/2211-LP_Fuehrerscheinboegen_Klasse-B-2.pdf)

## Valider une leçon de conduite

Termine le parcours assisté, puis recommence depuis le début en autonomie. Seul le deuxième passage réussi compte dans les 20 validations. L’objectif, les instruments, les panneaux et le signal de freinage d’urgence restent disponibles. Les suggestions de commande et la pause pédagogique de l’embrayage disparaissent. Ouvrir l’aide, les consignes ou le tutoriel repasse en conduite assistée. Tu peux recommencer l’épreuve autonome après un échec.

Sur la même adresse et le même navigateur, les leçons déjà réussies en V10 donnent directement accès à l’épreuve autonome. La sauvegarde dépend du stockage local du navigateur. Les adresses de GitHub Pages et du domaine personnel, HTTP et HTTPS, ainsi que l’édition hors ligne ont des sauvegardes distinctes. En mode fichier, la persistance dépend du navigateur et du chemin du fichier.

## Langue du jeu

Le sélecteur en haut à droite de l’accueil propose **Français**, **English** et **Deutsch**. Le jeu détecte la langue du navigateur au premier lancement. Une langue non prise en charge donne l’allemand. Le navigateur conserve la langue choisie si le stockage local est autorisé. En cours de conduite, ouvre **Pause → Accueil** pour revenir au sélecteur. Les noms de rues et la signalisation locale restent dans leur langue d’origine. Le choix manuel est prioritaire. Le réglage du clavier reste indépendant de cette langue.

## Routes de la version 10

Blender génère les maillages de la chaussée, les raccords, les bordures, le marquage et la texture de l’enrobé. Les profils de la ville proviennent de la grille de terrain du simulateur. En ville, le jeu affiche les secteurs proches de la voiture à partir de tuiles de 142 m. Les calculs de contact des roues et de circulation conservent leurs repères. Les détails et les carrefours sont des adaptations graphiques.

Pour comparer les conditions, essaie **Conduite libre → Comme sur la couverture**, puis **Conduite libre → Pluie → A 672**.

## Lumière et démonstrations

Dans **Conduite libre**, choisis **Comme sur la couverture** pour partir à Mathildenhöhe avec la Porsche 911 jaune. Ce raccourci sélectionne cette voiture dans le garage et mémorise la lumière dorée. La caméra se recentre à mesure que tu accélères. Appuie sur **C** pour changer de vue. Les départs ordinaires restent disponibles avec la voiture de ton choix, en journée, à l’heure dorée ou sous la pluie.

Ouvre une leçon pour observer le geste, puis teste les touches ou appuie sur les commandes illustrées. L’exercice reste arrêté pendant le tutoriel. Les flèches gauche et droite permettent de changer d’étape. Tu peux aussi utiliser **Étape suivante**, **Précédent** et **Passer le tutoriel**. La dernière étape permet de commencer la leçon. Si le départ est en mouvement, vérifie l’allure et le rapport affichés en haut du tutoriel avant de commencer.

Depuis la conduite, utilise **Pause → Revoir le tutoriel**. **Reprendre** te ramène au même point. Pour un départ en journée, utilise **Lumière** avant la leçon. Sur écran tactile, les essais du tutoriel servent à repérer les commandes. En conduite, garde les pédales de frein et d’accélérateur enfoncées le temps voulu.

## Clavier

Les commandes utilisent les positions physiques des touches. Le sélecteur au bas de l’accueil permet de corriger les libellés si la détection automatique est indisponible ou incorrecte. Les flèches restent utilisables. Le sélecteur change les libellés sans déplacer les commandes physiques.

| Commande | QWERTZ | QWERTY | AZERTY |
| --- | --- | --- | --- |
| Accélérer | W | W | Z |
| Braquer à gauche | A | A | Q |
| Freiner | S | S | S |
| Braquer à droite | D | D | D |
| Clignotants gauche et droit | Q et F | Q et F | A et F |
| Regard gauche et droit | Y et X | Z et X | W et X |

## Premiers mètres

Mets le contact avec **M**, maintiens **E** pour débrayer et actionne le démarreur avec **B**. Attends le ralenti, garde **E** enfoncée et passe la première avec **1**. Le jeu te guide ensuite pour desserrer le frein de stationnement et atteindre le point de patinage.

| Commande | Touche |
| --- | --- |
| Direction | Flèches gauche / droite ou touches ci-dessus |
| Accélérateur | W ou Z selon clavier, ou flèche haut |
| Frein | S ou flèche bas |
| Embrayage | E |
| Rapports, point mort, marche arrière | 1 à 6, N, R |
| Frein de stationnement | Espace |
| Clignotants | Voir les touches du clavier ci-dessus |
| Caméra | C |
| Garage | G |
| Aide | H |

Sur écran tactile, touche la pédale d’embrayage pour la maintenir enfoncée puis à nouveau pour la relâcher.

## Hébergement

Le répertoire `docs/` contient tous les fichiers à servir. Aucun assemblage ni serveur applicatif n’est requis. Conserve les chemins relatifs et les fichiers de crédits. Dans les paramètres de GitHub Pages, choisis la branche `main` et le dossier `/docs`. La procédure complète figure dans [PUBLICATION.md](PUBLICATION.md).

## Développement

Le dossier `engine/` contient les sources des éléments Blender et du rendu logiciel WebAssembly. Leurs versions compilées sont déjà présentes dans `docs/`. Les tests se lancent avec Node.js 24 depuis la racine du projet.

```sh
for test in tests/*.mjs; do node "$test" || exit 1; done
```

### Régénérer les routes

Le site et le jeu autonome fonctionnent sans installer Blender. Pour modifier la génération, utilise Blender 4.3.2 et Node.js 22 ou plus récent. Depuis la racine du projet, enregistre d’abord toute modification manuelle des fichiers produits.

```sh
blender -b --factory-startup -t 4 --python-exit-code 1 --python engine/roads.py -- ../DB-Cooper-v10-Routes.blend
node tests/pavement.mjs
```

Le script `engine/network.mjs` transmet les mesures et les axes existants. `engine/roads.py` construit les surfaces et le matériau dans Blender, enregistre la scène, puis exporte les maillages indexés dans `docs/roadnet.js` et la texture dans `docs/bitume.jpg`. Le jeu lit les fichiers exportés. Toute modification du fichier .blend seul reste dans Blender. Modifie le générateur et relance la commande pour retrouver tes changements dans le jeu.

La scène s’ouvre sur le réseau de Darmstadt. Dans le gestionnaire de scène, active le moniteur de **Fahrschule · A5** ou **Riviera** et masque les autres réseaux pour les consulter séparément. Les trois parcours ont leurs propres origines.

### Autres composants

Pour reconstruire les autres modèles et le moteur logiciel, utilise Blender 4.3 et Zig 0.14.1.

```sh
blender -b -t 2 -P engine/coachwork.py
blender -b -t 2 --python-exit-code 1 -P engine/quartier.py
sh engine/build.sh
```

Les données géographiques et le comportement des véhicules sont adaptés à la simulation. Les sources et licences figurent dans [les crédits](docs/credits.txt), [la licence Three.js](docs/three-LICENSE.txt) et [la licence des polices](docs/font-LICENSE.txt).
