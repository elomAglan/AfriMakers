# Guide de contribution — AfriMakers

Merci de contribuer à AfriMakers ! Ce guide décrit les règles pour garder le code propre et cohérent.

En participant, vous acceptez de respecter le [code de conduite](CODE_OF_CONDUCT.md). Une faille de sécurité se signale en privé, selon la [politique de sécurité](SECURITY.md), jamais dans une issue publique.

## Prérequis

- Node.js ≥ 20, npm ≥ 10
- L'API Go (yeleen-hunt) lancée en local sur le port 8080
- Lire le `README.md` pour l'installation et les variables d'environnement.

## Branches

- `develop` : branche par défaut, où l'on intègre le travail en cours.
- `main` : version publiée. Protégée : on n'y pousse jamais directement, elle ne reçoit que des pull requests approuvées par un responsable.

## Workflow

1. Partir de `develop` à jour : `git checkout develop && git pull`, puis créer sa branche : `git checkout -b feat/ma-feature`
2. Installer les dépendances : `npm install`
3. Copier l'environnement : `cp .env.example .env.local`
4. Développer en respectant les conventions ci-dessous.
5. Vérifier avant commit :
   - `npm run lint` (aucune erreur bloquante)
   - `npm run build` (build OK)
6. Ouvrir une Pull Request **vers `develop`** en remplissant le modèle (description, captures si l'interface change).
7. Pour publier, un responsable ouvre une Pull Request `develop` → `main`. Elle doit être approuvée avant la fusion ; tout nouveau push annule l'approbation.

## Conventions

- **Langue** : interface et commentaires en français ; code (identifiants, fichiers) en anglais.
- **Imports** : utiliser l'alias `@/` plutôt que des chemins relatifs.
- **Typage** : mode strict ; éviter les `any`. Centraliser les types dans `types/`.
- **Composants** : Server Components par défaut ; `"use client"` uniquement si nécessaire.
- **Styles** : classes Tailwind utilitaires, pas de CSS modules.
- **Validation** : toute entrée utilisateur validée avec Zod avant traitement.
- **Données** : les mocks vivent dans `lib/data.ts`. Toute nouvelle source de données doit exposer les mêmes types (`types/`).

## Commits

Format recommandé (Conventional Commits) :

```
feat: ajouter la pagination des créateurs
fix: corriger le filtre par catégorie
docs: mettre à jour le README
chore: bump dépendances
```

## Revue de code

- Une PR = un sujet.
- Pas de code mort ni de `console.log` laissés.
- Mettre à jour le README si le comportement change.

## Licence

Projet privé — tous droits réservés.
