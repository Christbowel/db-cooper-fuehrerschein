# D.B. Cooper Führerschein

Simulateur de conduite à boîte manuelle créé par Christ Bowel. La version 9 comprend 15 leçons, 53 étapes de tutoriel et 12 véhicules. La conduite libre permet d’explorer Darmstadt ou de s’entraîner sur le circuit de la Riviera.

**[Publier sur GitHub Pages avec ton sous-domaine IONOS](PUBLICATION.md)**

## Jouer sur ton ordinateur

Depuis la racine du dépôt, lance un serveur HTTP local avec Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Ouvre [le simulateur](http://127.0.0.1:8000/) dans un navigateur récent. Utilise le mode paysage sur téléphone pour profiter des rétroviseurs latéraux.

## Lumière et démonstrations

Dans **Conduite libre**, choisis **Comme sur la couverture** pour partir à Mathildenhöhe avec la Porsche 911 jaune. Ce raccourci sélectionne cette voiture dans le garage et mémorise la lumière dorée. La caméra se recentre à mesure que tu accélères. Appuie sur **C** pour changer de vue. Les départs ordinaires restent disponibles avec la voiture de ton choix, en journée, à l’heure dorée ou sous la pluie.

Ouvre une leçon pour observer le geste, puis teste les touches ou appuie sur les commandes illustrées. L’exercice reste arrêté pendant le tutoriel. Les flèches gauche et droite permettent de changer d’étape. Tu peux aussi utiliser **Étape suivante**, **Précédent** et **Passer le tutoriel**. La dernière étape permet de commencer la leçon. Si le départ est en mouvement, vérifie l’allure et le rapport affichés en haut du tutoriel avant de commencer.

Depuis la conduite, utilise **Pause → Revoir le tutoriel**. **Reprendre** te ramène au même point. Pour un départ en journée, utilise **Lumière** avant la leçon. Sur écran tactile, les essais du tutoriel servent à repérer les commandes. En conduite, garde les pédales de frein et d’accélérateur enfoncées le temps voulu.

## Premiers mètres

Mets le contact avec **M**, maintiens **E** pour débrayer et actionne le démarreur avec **B**. Attends le ralenti, garde **E** enfoncée et passe la première avec **1**. Le jeu te guide ensuite pour desserrer le frein de stationnement et atteindre le point de patinage.

| Commande | Touche |
| --- | --- |
| Direction | Q / D ou flèches gauche / droite |
| Accélérateur | Z ou flèche haut |
| Frein | S ou flèche bas |
| Embrayage | E |
| Rapports, point mort, marche arrière | 1 à 6, N, R |
| Frein de stationnement | Espace |
| Clignotants | A / F |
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

Pour reconstruire les ressources après modification des modèles ou du moteur, utilise Blender 4.3 et Zig 0.14.1.

```sh
blender -b -t 2 -P engine/coachwork.py
sh engine/build.sh
```

Les données géographiques et le comportement des véhicules sont adaptés à la simulation. Les sources et licences figurent dans [les crédits](docs/credits.txt), [la licence Three.js](docs/three-LICENSE.txt) et [la licence des polices](docs/font-LICENSE.txt).
