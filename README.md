# AfriMakers

> Plateforme web mettant en avant les projets numériques créés en Afrique.

AfriMakers est une application **Next.js 16 (App Router)** en TypeScript, stylée avec **Tailwind CSS v4**, validation **Zod**. Les données et l'authentification viennent de l'API Go du projet (yeleen-hunt), à lancer à côté (port 8080).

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
NEXT_PUBLIC_API_URL=http://localhost:8080
BETTER_AUTH_SECRET=change-me
BETTER_AUTH_URL=http://localhost:3000
```

- `NEXT_PUBLIC_API_URL` : adresse de l'API Go (yeleen-hunt) vue par le navigateur. Figée au build.
- `API_INTERNAL_URL` (facultative) : adresse de l'API pour les pages rendues par le serveur Next, si elle diffère de la précédente (cas Docker). Par défaut `NEXT_PUBLIC_API_URL`.

## Scripts

- `npm run dev` : serveur de dev
- `npm run build` : build production
- `npm run start` : serveur production
- `npm run lint` : ESLint

## Docker

Lancer d'abord l'API Go sur la machine (port 8080, voir yeleen-hunt), puis :

```
docker compose up --build
```

Le site est sur http://localhost:3000. Arrêt : `docker compose down`.

- L'image est un build de production (`next build` en sortie *standalone*, Node 24, utilisateur non root).
- Variables surchargeables au lancement : `NEXT_PUBLIC_API_URL` (au build), `API_INTERNAL_URL` (défaut `http://host.docker.internal:8080`), `WEB_PORT` (défaut 3000). Exemple : `WEB_PORT=3001 docker compose up --build`.
- L'API n'accepte que l'origine `FRONTEND_URL` (CORS) : si le port change, mettre à jour `FRONTEND_URL` côté API.
- Après une modification du code, relancer avec `--build`. Pour développer avec rechargement à chaud, utiliser `npm run dev` hors Docker.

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

## Contribuer

- Le travail se fait sur `develop` ; `main` ne reçoit que des pull requests approuvées par un responsable. Détails dans [CONTRIBUTING.md](CONTRIBUTING.md).
- [Code de conduite](CODE_OF_CONDUCT.md)
- [Politique de sécurité](SECURITY.md) : une faille se signale en privé, jamais dans une issue publique.

## Licence

Code source visible publiquement, **tous droits réservés** (voir [LICENSE](LICENSE)). Aucune réutilisation, copie ou redistribution sans l'accord écrit de l'auteur.

