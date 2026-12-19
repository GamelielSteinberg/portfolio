# Portfolio de Gameliel Steinberg

Site statique publié avec GitHub Pages. Le workflow construit les pages depuis les fichiers de contenu et déploie uniquement le dossier `_site/`.

## Modifier le contenu

- Ajoute ou modifie une fiche JSON dans `content/projects/`.
- Place les images dans `content/assets/projects/<slug>/` et référence leur nom dans la liste `images` de la fiche. La première image sert de couverture.
- Ajoute ou modifie une étape de cursus dans `content/milestones/`.
- Le nom de chaque fichier JSON doit correspondre à son `slug`. Utilise `"status": "published"` pour les contenus de ce dépôt.

Les brouillons restent dans le dépôt privé du portfolio. Ce dépôt public contient uniquement les contenus destinés à être publiés.

## Prévisualiser en local

Installe Node.js 20 ou plus récent, puis lance

```bash
npm run dev
```

Ouvre http://127.0.0.1:8000. La commande reconstruit le site au démarrage. Relance-la après une modification.

## Publication

Le workflow `.github/workflows/pages.yml` construit et publie le site à chaque envoi sur `main`. Dans **Settings → Pages → Build and deployment**, la source doit être **GitHub Actions**. Le chemin du dépôt est fourni au build par GitHub Pages. Le site fonctionne également avec un domaine personnalisé.

Le dossier `_site/` est généré et peut être supprimé. Ne le modifie pas directement.

## Mettre à jour le CV

Remplace src/assets/cv-gameliel-steinberg.pdf par le PDF destiné au public. Le bouton de l’accueil utilise ce fichier et propose son téléchargement. Vérifie les coordonnées présentes dans le PDF avant de publier, puis envoie la modification sur main.
