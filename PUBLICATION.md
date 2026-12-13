# Publier D.B. Cooper Führerschein sur GitHub Pages

Cette archive contient les fichiers de la version 8 prêts à servir dans `docs/`. Les sources Blender et WebAssembly se trouvent dans `engine/` et les tests dans `tests/`. Il n’y a aucune dépendance à installer pour publier. GitHub héberge le jeu et IONOS gère le DNS.

## 1. Envoyer le projet sur ton compte

Sur [GitHub](https://github.com/new), crée un dépôt vide nommé `db-cooper-fuehrerschein`. Laisse les options de création de README, de licence et de fichier .gitignore désactivées. GitHub Free nécessite un dépôt public pour Pages. Dans ce cas, tout le code du dépôt est visible. GitHub Pro et certaines offres pour organisations permettent aussi les dépôts privés.

Décompresse l’archive. Ouvre un terminal dans le dossier qui contient ce guide, `README.md`, `docs/`, `engine/` et `tests/`. Remplace `TON-IDENTIFIANT` par le propriétaire du dépôt GitHub. Si tu as choisi un autre nom de dépôt, adapte également la dernière partie de l’adresse.

```sh
git init -b main
git add .
git commit -m "D.B. Cooper Führerschein v8"
git remote add origin https://github.com/TON-IDENTIFIANT/db-cooper-fuehrerschein.git
git push -u origin main
```

Si Git te demande de te connecter, utilise ton mode de connexion GitHub habituel. Le ZIP ne contient aucun identifiant de connexion.

## 2. Activer GitHub Pages

1. Dans le dépôt, ouvre **Settings → Pages**.
2. Sous **Build and deployment**, choisis **Deploy from a branch**.
3. Choisis la branche **main**, puis le dossier **/docs**. Clique sur **Save**.
4. Attends que GitHub affiche **Visit site**, puis vérifie que le jeu s’ouvre. L’adresse de projet habituelle est `https://TON-IDENTIFIANT.github.io/db-cooper-fuehrerschein/`.

Le dossier publié contient déjà `index.html` et `.nojekyll`. Les changements que tu envoies ensuite sur `main` dans `docs/` actualisent le jeu.

## 3. Déclarer le sous-domaine dans GitHub

Choisis un sous-domaine libre. Dans cet exemple, le domaine principal est `exemple.fr` et le jeu s’ouvrira sur `permis.exemple.fr`. Remplace-les par tes vraies valeurs.

Avant de modifier le DNS, saisis l’adresse complète du sous-domaine dans **Settings → Pages → Custom domain**, sans `https://` ni barre finale. Clique sur **Save**. GitHub gère le fichier `CNAME` correspondant. Aucun domaine fictif n’est inclus dans le ZIP.

Si GitHub crée un commit pour le domaine, récupère-le localement depuis le dossier du projet avant de reprendre tes modifications.

```sh
git pull --ff-only origin main
```

## 4. Ajouter le CNAME chez IONOS

Si les serveurs de noms du domaine sont ceux d’IONOS, ouvre **Domaines et SSL → domaine principal → DNS → Ajouter un enregistrement**. Sinon, configure cet enregistrement chez le fournisseur qui gère effectivement la zone DNS.

| Champ IONOS | Valeur pour cet exemple |
| --- | --- |
| Type | `CNAME` |
| Nom d’hôte | `permis` |
| Pointe vers | `TON-IDENTIFIANT.github.io` |
| TTL | Valeur par défaut |

Pour un dépôt d’organisation, utilise son identifiant à la place du tien. La cible contient uniquement le nom d’hôte GitHub Pages, sans protocole, chemin ou nom de dépôt. Vérifie que le nom complet affiché par IONOS est bien celui du sous-domaine choisi.

Garde les réglages du domaine principal, de `www` et de la messagerie intacts. Si IONOS signale un conflit sur ce sous-domaine, vérifie quel service l’utilise avant de remplacer quoi que ce soit. Tu peux aussi choisir un sous-domaine libre et actualiser la valeur dans GitHub Pages.

## 5. Vérifier le domaine et HTTPS

Remplace l’exemple ci-dessous par ton sous-domaine pour contrôler le DNS.

```sh
nslookup -type=CNAME permis.exemple.fr
```

La réponse doit indiquer le nom d’hôte GitHub Pages du propriétaire du dépôt. Retourne dans **Settings → Pages**. Lorsque le contrôle DNS a réussi et que le certificat est prêt, active **Enforce HTTPS**. L’option peut prendre jusqu’à 24 heures pour apparaître. Ouvre enfin l’adresse HTTPS de ton sous-domaine et teste la conduite libre.

## Documentation officielle

- [GitHub Pages — choix de la branche et du dossier](https://docs.github.com/fr/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages — gestion d’un domaine personnalisé](https://docs.github.com/fr/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [IONOS — création d’un enregistrement CNAME](https://www.ionos.fr/assistance/domaines/configurer-des-enregistrements-cname-pour-des-sous-domaines/configurer-un-enregistrement-cname-pour-un-sous-domaine-existant/)
