/**
 * L'admin Keystatic n'est accessible que :
 *  - en développement (mode « local » : écrit dans content/ sur ta machine) ;
 *  - en production si le mode GitHub est configuré (connexion GitHub obligatoire).
 * En production sans GitHub, le mode « local » exposerait une API d'écriture
 * sans authentification : on la désactive.
 */
export const isKeystaticEnabled = () =>
  process.env.NODE_ENV === "development" || Boolean(process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO);
