# Tests de parcours

Ces tests ouvrent l'application dans Chrome et suivent les principaux parcours, sur ordinateur et sur mobile.

## Lancer

Démarrer l'API (port 3000, avec Meilisearch) et l'application (`npm run dev`, port 4500), puis :

```bash
npm run test:e2e                               # tout
npm run test:e2e -- --project=desktop          # ordinateur seulement
npm run test:e2e -- search                     # un fichier
npm run test:e2e -- --trace on                 # enregistre chaque étape, plus lent
npm run test:e2e -- --ui                       # interface, pour écrire ou comprendre un test
npx playwright show-report                     # dernier rapport, avec captures
```

La première fois, copier `e2e/.env.example` en `e2e/.env` (non versionné) et choisir un mot de passe : le compte de test est créé tout seul dans la base locale.

Chrome doit être installé. `E2E_BASE_URL` permet de viser une autre adresse ; la production est refusée.

## À savoir

- Un test échoue aussi si la page affiche une erreur dans la console, un écart d'hydratation ou une réponse 5xx (`support/test.js`). Les défauts déjà connus y sont listés dans `KNOWN_PROBLEMS`, à retirer une fois corrigés.
- Les requêtes vers d'autres sites (Matomo, fonds de carte…) sont bloquées dans Chrome (`playwright.config.js`).
- Les tests connectés écrivent dans la base : ils refusent une API qui n'est pas locale. Ils suppriment ce qu'ils créent, mais chaque inscription testée laisse un compte anonymisé (« Anonyme »), comme toute suppression de compte, et un e-mail de bienvenue en attente dans Sidekiq.
- L'API limite à 10 connexions en 3 minutes par compte, et un passage complet en fait 9 : attendre 3 minutes entre deux passages, sinon la connexion échoue.
- Pour un test connecté : `test.use({ storageState: SESSION_FILE })` (`support/account.js`). Ordinateur et mobile tournent en même temps avec le même compte : ne pas modifier les mêmes données. Un test qui se déconnecte ouvre sa propre session avec `signIn` : la déconnexion ferme la session pour de bon.
- Un test qui provoque une panne de l'API reçoit `pageProblems` et en retire les erreurs attendues avec `forgetProblems()`.
- Les falaises et salles utilisées sont dans `support/data.js`.
- `test.fail()` marque un comportement attendu mais pas encore en place. La liste affiche `✘` pour ces tests, sans les compter comme des échecs : c'est le bilan final qui compte.
- Si le serveur de développement répond « Dev server is unavailable », la page est rechargée une fois et le rapport le mentionne. Toute autre erreur 5xx fait échouer le test.
- Importer `test` depuis `./support/test`, pas depuis `@playwright/test`, et ouvrir les pages avec `open()`, qui attend l'hydratation.
