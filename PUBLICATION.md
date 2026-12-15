# Mettre à jour D.B. Cooper Führerschein sur GitHub Pages

Cette archive est prévue pour le dépôt existant `christbowel/db-cooper-fuehrerschein`. Le jeu se trouve dans `docs/`. Le fichier `docs/CNAME` contient `auto.christbowel.com`. Le rendu 3D et les données de la ville sont déjà compilés.

L’archive complète contient directement les dossiers `docs`, `engine` et `tests`. La petite archive de mise à jour contient seulement les fichiers modifiés depuis la V10 et fonctionne aussi sur les V11 et V12. Pour le correctif, extrais-le dans un dossier vide, suis la section de copie vers ton dépôt existant, puis fais les essais dans ton dépôt avant le commit. Ne copie pas l’archive hors ligne dans le dépôt.

## Essayer la version 13 sans toucher au dépôt

Décompresse le ZIP dans un nouveau dossier, puis ouvre un terminal dans le dossier qui contient ce guide et le dossier `docs`.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Ouvre [le jeu local](http://127.0.0.1:8000/). Essaie **Conduite libre → Darmstadt après la pluie**, les deux guides dans **Learn die Theorie**, le test de compréhension et **Theorieprüfung**. Vérifie la reprise d’une tentative et les libellés du clavier en QWERTZ. Essaie **Leçons de conduite → Premier démarrage**, puis **Conduite libre → Comme sur la couverture**. Vérifie le sélecteur de langue en haut à droite et recharge la page pour contrôler la mémorisation. Ferme le serveur avec Ctrl+C.

## Copier les fichiers dans ton dépôt

Dans le même terminal, définis la source avant de te déplacer. Si Git affiche des modifications locales, vérifie-les et sauvegarde ton travail avant de poursuivre.

```sh
source_v13="$PWD"
cd ~/Arbeit/AUTO
git status --short
git remote -v
git branch --show-current
```

Vérifie que tu es sur `main` dans le bon dépôt et que le dossier de travail est propre. Récupère le dernier commit GitHub, notamment le fichier de domaine créé par Pages. La copie ci-dessous remplace les fichiers du jeu de même nom. Elle conserve ton historique et le CNAME déjà configuré dans ton dépôt.

```sh
git pull --ff-only origin main
rsync -av --exclude='docs/CNAME' "$source_v13/" ./
git status --short
cat docs/CNAME
```

Le fichier doit contenir `auto.christbowel.com`. Si nécessaire, utilise le fichier fourni dans l’archive. Garde le ZIP et la version autonome hors du dossier publié.

## Publier quand tu es prêt

```sh
node --test tests/*.mjs
git add docs engine tests COUVERTURE.md README.md PUBLICATION.md package.json
git diff --cached --stat
git commit -m "D.B. Cooper Führerschein v13 — Darmstadt à l’heure bleue et apprentissage des symboles"
git push origin main
```

Conserve la publication GitHub Pages depuis `main` et le dossier `/docs`. Cette mise à jour du jeu ne nécessite aucun changement des enregistrements IONOS. Après le déploiement, recharge le site avec Ctrl+Maj+R.
