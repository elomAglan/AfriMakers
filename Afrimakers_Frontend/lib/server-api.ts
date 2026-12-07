/**
 * Base de l'API pour les appels faits par le serveur Next (pages serveur).
 *
 * Le navigateur utilise NEXT_PUBLIC_API_URL. Dans Docker, le serveur Next tourne
 * dans un conteneur où « localhost » désigne le conteneur lui-même : il passe
 * alors par API_INTERNAL_URL (ex. http://host.docker.internal:8080).
 * Hors Docker, API_INTERNAL_URL est vide et les deux adresses sont identiques.
 */
export const SERVER_API_BASE =
  process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
