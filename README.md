# AfriMakers

> Plateforme web mettant en avant les projets numériques créés en Afrique.

AfriMakers est une application **Next.js 16 (App Router)** en TypeScript, stylée avec **Tailwind CSS v4**, authentification **better-auth**, validation **Zod**.

## Prérequis

- Node.js >= 20
- npm >= 10
- Git

## Installation

```bash
git clone https://github.com/elomAglan/AfriMakers.git
cd AfriMakers
npm install
npm run dev
```

Application disponible sur http://localhost:3000.

## Variables d'environnement

Créer `.env.local` :

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_SECRET=change-me
BETTER_AUTH_URL=http://localhost:3000
```

## Scripts

- `npm run dev` : serveur de dev
- `npm run build` : build production
- `npm run start` : serveur production
- `npm run lint` : ESLint

## Structure

- `app/` routes Next.js
- `components/` UI
- `lib/` données/helpers
- `types/` types TS

## Conventions

- Alias `@/`
- Typage strict, éviter `any`
- Server Components par défaut
- Validation Zod

## Déploiement

Optimisé Vercel : `npm run build` puis déployer `main`.

## Licence

Projet privé — tous droits réservés.

