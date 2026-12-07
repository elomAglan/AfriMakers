# Politique de sécurité

## Versions prises en charge

Seule la version en production, construite depuis la branche `main`, reçoit des correctifs de sécurité. La branche `develop` contient le travail en cours.

| Branche | Correctifs de sécurité |
|---|---|
| `main` | ✅ |
| `develop` | ✅ (avant publication sur `main`) |
| autres | ❌ |

## Signaler une faille

**N'ouvrez pas d'issue publique pour une faille de sécurité** : elle serait visible de tout le monde avant d'être corrigée.

Utilisez le signalement privé de GitHub :

**[https://github.com/elomAglan/AfriMakers/security/advisories/new](https://github.com/elomAglan/AfriMakers/security/advisories/new)**

(onglet **Security** du dépôt → **Report a vulnerability**). Seuls les responsables du projet voient le rapport.

Indiquez si possible :

- la page, la route ou le fichier concerné ;
- les étapes pour reproduire, avec une preuve de concept minimale ;
- l'impact estimé (données exposées, actions possibles, comptes concernés) ;
- votre environnement (navigateur, système) si c'est pertinent.

Les failles de l'API (projet séparé, yeleen-hunt) peuvent aussi être signalées ici : nous les transmettrons.

## Ce qui se passe ensuite

| Étape | Délai visé |
|---|---|
| Accusé de réception | 3 jours ouvrés |
| Première évaluation (confirmée ou non, gravité) | 7 jours ouvrés |
| Correctif pour une faille critique ou élevée | 30 jours |

Nous vous tenons informé de l'avancement et vous créditons dans l'avis de sécurité publié, sauf si vous préférez rester anonyme. Merci de ne pas divulguer la faille publiquement avant la publication du correctif.

## Dans le périmètre

- le site AfriMakers et le code de ce dépôt ;
- l'authentification, les sessions et les jetons ;
- l'accès aux données d'autres membres ou aux projets non publiés ;
- l'injection de script (XSS), les redirections ouvertes, le clickjacking.

## Hors périmètre

- les attaques par déni de service ou les tests de charge ;
- l'ingénierie sociale et le hameçonnage visant l'équipe ou les membres ;
- les failles des services tiers (GitHub, Google, hébergeur), à signaler à leur éditeur ;
- les rapports issus d'outils automatiques sans démonstration d'un impact réel.

Merci de tester uniquement avec vos propres comptes et de ne jamais accéder aux données d'autres personnes, les modifier ou les supprimer.
