# Migration Nuxt 2 / Vue 2 → Nuxt 4 / Vue 3

Fichier de suivi : décisions, lots réalisés, anomalies trouvées et tests navigateur à faire.

## Décisions (validées le 06/12/2026)

- `$axios` et `$auth` recréés en Nuxt 4 avec la **même interface** (`loggedIn`, `user`, `fetchUser`, `logout`, `loginWith`, `refreshTokens`, `$storage.getUniversal`) pour ne pas toucher aux ~500 fichiers qui les utilisent. Plugin auth maison, pas `@sidebase/nuxt-auth`.
- On **garde l'Options API**. Seules les concerns qui font `fetch()` passent en composables appelés dans `setup()` (`useAsyncData`).
- Bus `$root` remplacé par `this.$bus` (lot 1.1).
- Vuetify ~~3~~ **4** (décision de la phase 0, 06/12/2026) migré avec `eslint-plugin-vuetify` (correction automatique, compatibilité Vuetify 4 à vérifier), puis à la main domaine par domaine.
- i18n v10 en `legacy: true` au départ (blocs `i18n: {}` des composants conservés).
- Pinia dès la migration, Leaflet utilisé directement (sans `vue2-leaflet`).
- Phase 1 (préparation) faite sur Nuxt 2 et fusionnable dans `master` au fil de l'eau.

## Point d'étape du 07/12/2026 — à lire en premier pour la prochaine session

**Où on en est** : branche `devel/nuxt4`, travail commité par l'utilisateur·ice jusqu'à `3adf04f3` (« Avancement migration nuxt 4, vuetify 4 », constaté le 09/12/2026 ; l'utilisateur·ice gère git). Les lots 2.1 à 2.4 bis sont faits et vérifiés. Les lots 2.5 (Vuetify 4), 2.6 (bibliothèques) et 2.7 (finitions) sont **codés** ; leur vérification est en cours : parcours Chrome automatisés presque terminés, contrôle visuel par l'utilisateur·ice en cours, déploiement serveur pas commencé. L'application démarre en dev (`npm run dev`, port 4500, API locale sur le port 3000) et les pages parcourues ne produisent plus d'erreur ni d'avertissement Vue.

**Vérifié à ce jour**
- `npm run lint` : 0 erreur, 2 avertissements (`FriendAscents.vue` `vue/no-template-shadow`, `guide-books.vue` `vue/order-in-components`) ; `npm run build` OK en 2 min 13 s (Node 24.16.0). Les deux relancés le 09/12/2026 sur `3adf04f3`.
- Chrome headless, sans compte : 76 pages publiques sans erreur (production) ; avec le compte de test : 107 pages sans paramètre, 31 pages d'administration de la salle 663 sans identifiant, 31 avec identifiants (concours, étiquettes, espaces, voie, fiche d'équipe), 20 pages d'administration de la salle 3 (spray wall 1 fiche / modification / studio, concours 296…), formulaires de création (ouvreur·se, spray wall, membre, groupe d'espaces, objet 3D), menu de gauche, localisation (permission accordée / refusée / rechargement).
- Corrigé dans la session (détails dans les sections du lot 2.5, « Correctif signalé en test » et le journal) : Three.js sous Proxy Vue 3 (`markRaw`), `DownToCloseDialog`, polices et tailles de texte de Vuetify 4, couleurs d'environnement en retard d'une navigation, lignes de voies (`#prepend`), boutons `outlined`, texte blanc sur photos, fils d'Ariane (`title` / `disabled`), slots `item.raw` des `v-select`, `v-once` en Vue 3, `<p>` contenant des composants Vuetify, `created` → `mounted` dans `GymLabelTemplateConcern`, toast rejoué au démarrage, logos du menu, titres du menu, `location=` sur 18 `v-btn`, couleur par défaut des contrôles de sélection, localisation.

**Reste à faire, par ordre de priorité**
1. ~~`npm run build` + `npm run lint`~~ (fait le 09/12/2026, voir le journal ; commande Node 24 : `export PATH=$(ls -d ~/.nvm/versions/node/v24*/bin | head -1):$PATH`). Reste : redémarrer `nuxt dev` (efface l'erreur `GlobalSearch` restée dans le panneau d'erreurs Nuxt).
2. **Contrôle visuel par l'utilisateur·ice** (non vérifiable par script) : les 28 fichiers où un `<p>` est devenu un `<div>` (espacements), les 18 `v-btn` dont `location` a été retiré (positions), les interrupteurs, cases et curseurs en `primary` (nouveaux `defaults` dans `nuxt.config.ts`), les fils d'Ariane (39 pages), le menu de gauche en clair et en sombre. Les points « non vérifiables par script » du lot 2.5 restent la référence.
3. Ce qui n'a pas pu être testé faute de données ou de droits : modification d'un·e ouvreur·se (aucun·e dans les salles 3 et 663), impression des étiquettes (l'API locale répond 500 : fichiers ActiveStorage absents de `oblyk-api/storage/`, hors front), enregistrement des formulaires (rien n'a été créé en base), fenêtres et éditeurs qui demandent des gestes (éditeurs 3D, tracé de prises).
4. Pistes de même nature que les défauts trouvés, **non vérifiées** : ~~43 hooks `created ()`~~ (traités le 09/12/2026, voir le journal ; restent 2 plantages dus aux données : `/videos/1` et `/comments/1` sans auteur·ice) ; ~~autres reliquats de props Vuetify 2~~ (traités le 09/12/2026, voir le journal) ; ~~`ascents/outdoor/new.vue:368` (`.$el` sur une `div`)~~ (corrigé le 09/12/2026, voir le journal) ; ~~`display.mobile` vaut `true` au rendu serveur~~ (analysé le 09/12/2026 : comportement identique à Nuxt 2, amélioration reportée après la migration, voir le journal). **Toutes les pistes du point 4 sont traitées.**
5. Déploiement serveur (systemd, nginx, `assetlinks.json`, suppression de `public/sw.js`) : voir « Lot 2.7 », à ne pas faire sans l'utilisateur·ice.
6. ~~Compte rendu final des lots 2.5 à 2.7~~ (rédigé le 09/12/2026 : section « Compte rendu final des lots 2.5 à 2.7 », après le lot 2.7), puis fusion / commit par l'utilisateur·ice.

**Méthode de test utilisée (les scripts étaient dans un dossier temporaire de la session et sont perdus)** : `puppeteer-core` (installé avec `fuite` sous `~/.nvm/versions/node/v16.14.0/lib/node_modules/fuite/node_modules/`) lancé avec Node 24 sur `/usr/bin/google-chrome` en mode `headless: 'new'` contre le serveur de dev de l'utilisateur·ice. Connexion : ouvrir `/sign-in`, taper dans `form input[type=email]` et `form input[type=password]` (le premier `input` est un piège anti-robot caché), Entrée, attendre 5 s. Recueil : `page.on('console')` avec les types `error`, `warn` **et** `warning`, `pageerror` et les réponses HTTP ≥ 500 ; ignorer `intlify`, `definePageMeta` / `NUXT_E1007`, `preload`, WebGL, `used as a key` (localforage). Pour trouver un défaut d'hydratation : récupérer le HTML serveur (`fetch` avec les cookies du navigateur) et le comparer au DOM final ; pour un défaut visuel : capture d'écran et lecture. Pièges : les crochets des noms de fichiers dans `curl` demandent `-g` ; une capture après des clics peut montrer une autre page ; ne pas demander tous les modules `.vue` au serveur Vite (ça compile des fichiers morts et affiche leurs erreurs dans le panneau Nuxt).

**Ce que Vuetify 4 / Vue 3 change et qu'on a retrouvé plusieurs fois** (à chercher d'abord quand un écran est « bizarre ») : opacité des icônes de début d'élément ; `v-list-item` en grille (seuls `#prepend` / `#append` vont sur les côtés) ; slots `#item`, `#chip`, `#selection` : `item` est l'objet de la liste (plus de `item.raw`) ; `v-breadcrumbs` : `title` / `disabled` ; `v-img dark` à remplacer par `text-white` ; `v-theme-provider` ne rend plus d'élément sans `with-background` ; plus de reset CSS (marges du navigateur) ni de police par défaut ; classes de typographie MD3 (`text-headline-small`…) ; `location` d'un `v-btn` = position décalée ; `<img>` dans un `v-avatar` à taille naturelle ; `v-chip` rendu avec une `div` (pas dans un `<p>`) ; contrôles de sélection gris par défaut ; points de rupture `md` 840 / `lg` 1145 / `xl` 1545 px (seuils de Vuetify 4 gardés, décision du 11/12/2026) ; `mobileBreakpoint: 'sm'` = sous 600 px en Vuetify 4 (sous 960 px en Vuetify 2), passé à `'md'` (sous 840 px) ; grille : classes `col-*` / `row` de Vuetify 2 sans effet (colonnes de largeur égale) → props `cols` / `md`…, et `cols="12"` à ajouter quand seule une taille par point de rupture était donnée ; Vue 3 : `v-once` dans des listes rendues côté client, Proxy et Three.js (`markRaw`), `$route` périmé dans un layout pendant une transition (`$router.currentRoute.value`), `$el` d'un composant à plusieurs racines = nœud commentaire.

**Avant de commiter / pousser** : ne pas committer `.env`. Le bloc « Compte de test » a été retiré de ce fichier le 09/12/2026 (identifiants gardés hors dépôt le temps de la migration) ; il reste dans l'historique git (commit `3adf04f3`).

## Phase 0 — preuve de concept Nuxt 4 (branche jetable `poc/nuxt4`)

Décisions du 06/12/2026 : preuve de concept avant la phase 2 ; **Vuetify 4** (sorti en février 2026, 4.3.6) plutôt que Vuetify 3 (maintenu, 3.13.8) pour éviter une seconde montée de version ; projet isolé dans `poc-nuxt4/` (son propre `package.json` et son propre lock : l'application Nuxt 2 et ses dépendances ne bougent pas). Le code commun qui fonctionne tel quel (`services/`, `mixins/`, `concerns/`, `lang/`) est réutilisé sans copie ; les fichiers à adapter sont copiés dans `poc-nuxt4/app/`.

Ce fichier est modifié sur la branche `poc/nuxt4` : à récupérer sur la branche de travail (`git checkout poc/nuxt4 -- migration_nuxt4.md`) avant d'abandonner la branche.

| Étape | Contenu | État |
|---|---|---|
| 0.a | Socle : Nuxt 4, Vuetify 4, i18n, Pinia ; `AppEnv` ; plugins `$bus`, `$axios`, `$auth` ; page de contrôle | Fait le 06/12/2026, test navigateur rapide OK |
| 0.b | Connexion : page de connexion, `loginWith`, rafraîchissement du jeton, déconnexion, middlewares `auth` / `admin` | Fait le 06/12/2026, test navigateur OK |
| 0.c | Layout par défaut (en-tête, menu) et page falaise (`CragConcern` → composable `useAsyncData`, `head()`) | Fait le 06/12/2026, test navigateur rapide OK |
| 0.d | Une carte Leaflet (composant de la phase 1) en Vue 3 | Fait le 06/12/2026 (build + rendu serveur vérifiés) ; test navigateur bloqué en dev par `require('luxon')` (anomalie non corrigée) |

Bilan : voir « Bilan de la phase 0 » après la section 0.d.

### 0.a — Socle — fait le 06/12/2026

**Versions installées** (dans `poc-nuxt4/` uniquement) : Nuxt 4.7.1 (Vite 8, Nitro 2.14), Vue 3.5.47, Vuetify 4.3.6 avec `vuetify-nuxt-module` 1.0.0-rc.7, `@nuxtjs/i18n` 10.8.0 (qui installe **vue-i18n 11**, pas 10), Pinia 4.1 et `@pinia/nuxt` 1.0.3, axios 1.22, jsona, `@mdi/js`, sass.

**Lancer** : `cd poc-nuxt4 && npm run dev` (port **4501**, autorisé par le CORS de l'API locale ; l'application Nuxt 2 peut tourner en même temps sur 4500). Le `.env` de la racine est lu (`--dotenv ../.env`). Build de production : `npm run build` (≈ 6 s contre ≈ 2 min pour Nuxt 2), puis `PORT=4501 npm run preview`.

**Ce qui a été mis en place**
- `nuxt.config.ts` :
  - alias `~/services`, `@/mixins`, etc. vers la racine du dépôt. Nuxt transmet les alias à Vite dans l'ordre de déclaration (`~` d'abord), donc un hook `vite:extendConfig` les trie du plus long au plus court ;
  - `resolve.dedupe` : le code commun doit utiliser les paquets de `poc-nuxt4/` (Vue 3) et non ceux de la racine (Vue 2) ;
  - pas d'auto-import de composants (comme `components: false`) ;
  - thème Vuetify repris de `vuetify.options.js`, icônes `mdi-svg` (compatibles `@mdi/js`).
- **`AppEnv` réutilisé sans modification** : `vite.define` remplace `process.env.VUE_APP_*` au build (option 1 du lot 1.6). Vérifié : l'URL de l'API et le jeton d'accès sont bien lus.
- `$bus` : `createEventBus` recopié à l'identique (le fichier Nuxt 2 importe Vue 2, impossible à importer ici).
- `$axios` : instance axios + port de `plugins/axios.js` (401 → rafraîchissement du jeton, 403 → redirections). `window.location` n'est utilisé que côté client ; côté serveur, redirection HTTP.
- `$auth` (plugin maison) : même interface que `auth-next` pour le code existant (`loggedIn`, `user`, `$state`, `fetchUser`, `loginWith`, `refreshTokens`, `logout`, `$storage.getUniversal('_token.local')`). **Mêmes cookies et même copie dans `localStorage`** que `auth-next` (`auth._token.local` = `Bearer <jwt>`, `auth._refresh_token.local`, expirations, `auth.strategy`) : les sessions ouvertes en Nuxt 2 restent valides après la bascule, et inversement en cas de retour arrière. L'utilisateur·ice est chargé·e côté serveur puis transmis·e au client (`useState`). Pendant l'initialisation, les requêtes de session passent sans les intercepteurs de `$axios`, comme en Nuxt 2 (le plugin axios était un plugin d'`auth-next`).
- Page de contrôle `/` en Options API : données chargées par `OblykApi` dans `useAsyncData` (dans `setup()`), `head()` déclaré dans un mixin, `$t`, `$tc`, bloc `i18n: {}`, `$bus`, composants Vuetify 4.

**Constats (vérifiés sur le build de production, rendu serveur)**

| Point | Résultat |
|---|---|
| `OblykApi`, `AppEnv`, `$axios` réutilisés tels quels, rendu serveur | OK (4379 falaises chargées côté serveur) |
| `$auth` côté serveur avec une session invalide | OK : session effacée (5 cookies `Max-Age=0`), page rendue « non connecté·e » |
| `head()` dans un mixin | **KO avec `defineNuxtComponent`** : il ne lit que le `head` du composant lui-même et l'appelle avec `nuxtApp` au lieu de `this`. **Solution validée** : plugin `04.options-head.js`, mixin global qui appelle `useHead(() => this.$options.head.call(this))` dans `created`. `head()` des concerns et des pages fonctionne alors comme en Nuxt 2 (avec `this`, réactif). Les pages n'utilisent donc **pas** `defineNuxtComponent`. |
| Clé `hid` des balises meta | OK : la `description` par défaut (`hid: 'description'`) est remplacée par celle de la page, pas dupliquée. Le passage de `hid` à `key` n'est pas obligatoire. |
| i18n mode legacy | `@nuxtjs/i18n` retire l'API legacy du bundle par défaut : il faut `bundle.compositionOnly: false` (et `types: 'legacy'`). Ensuite `$t`, paramètres `{x}` et blocs `i18n: { messages }` des composants : OK. Le mode legacy est **déprécié** dans vue-i18n 11 (avertissements au démarrage) et le sera aussi dans `@nuxtjs/i18n` 11. |
| `$tc` | **Absent** dans vue-i18n 11 (`this.$tc is not a function`) : les 153 appels sont à passer en `$t(key, n)` (déjà prévu). |
| Vuetify + i18n legacy | `vuetify-nuxt-module` branche Vuetify sur `@nuxtjs/i18n` avec un adaptateur qui suppose le mode composition : **createVuetify plante** (`weekInfo`). Contourné par le plugin `00.vuetify-locale.js` (traductions propres à Vuetify, comme en Nuxt 2). |
| `$vuetify.display.mobile` côté serveur | **`true`** quel que soit l'écran : le rendu serveur est en mode mobile puis bascule au chargement sur ordinateur (saut de mise en page, risque relevé dans le plan). Piste à tester : les « client hints » de `vuetify-nuxt-module` (`ssrClientHints`). |
| Avertissements i18n en développement | Une page avec un bloc `i18n: {}` produit des avertissements « Fall back to translate … with root locale » pour les clés globales (en développement seulement). |

**Tests navigateur** (`cd poc-nuxt4 && npm run dev`, puis http://localhost:4501, console ouverte) — test rapide OK le 06/12/2026
- [ ] P1 · La page s'affiche avec les chiffres (falaises, salles) ; le titre de l'onglet contient le nombre de falaises
- [ ] P1 · Console : pas d'erreur ni d'avertissement d'hydratation (« Hydration mismatch ») ; noter ceux qui apparaissent
- [ ] P1 · Bouton « Émettre sur le bus » → « Reçu : pong 2 »
- [ ] P2 · Ouvrir la page dans un onglet déjà connecté à l'app Nuxt 2 (localhost:4500) : « Connexion : connecté·e (prénom) » (les cookies sont partagés par `localhost`). Note : c'est le premier vrai test de la reprise des sessions `auth-next`.
- [ ] P2 · Largeur ordinateur : la valeur « Mobile » passe-t-elle de `true` (serveur) à `false` après chargement, avec un saut visible ?

### 0.b — Connexion — fait le 06/12/2026

**Ce qui a été porté** (copies adaptées dans `poc-nuxt4/app/`, originaux inchangés)
- **Vrais composants en Vuetify 4** : `SignInForm`, `SubmitForm`, `OverlayForm`, `RequiredExplained`, `AppAlert` (affiché dans le layout), page `sign-in`. Changements Vuetify relevés :
  - `outlined` → `variant="outlined"` ; `text` / `elevation="0"` → `variant="text"` / `variant="flat"` ; `small` → `size="small"` ;
  - `append-icon` + `@click:append` → `append-inner-icon` + `@click:append-inner` ; `<v-icon>{{ mdi }}</v-icon>` → `<v-icon :icon="mdi" />` (l'ancienne forme fonctionne encore) ;
  - `v-alert dismissible` → `closable` ; `v-overlay absolute :value` → `contained :model-value` (+ classes de centrage) ; `v-progress-circular :value` → `:model-value` ; `dark` → `theme="dark"` ;
  - classes : `text--disabled` → `text-disabled`, `red--text text--lighten-1` → `text-red-lighten-1`.
- **Pinia** : stores `notification` et `likes` portés avec les mêmes noms d'état, de getters et d'actions. Appel : `useNotificationStore().changeNotificationStatus(x)` au lieu de `this.$store.dispatch('notification/changeNotificationStatus', x)` (55 `dispatch` et une trentaine de `getters` / `state` à convertir ; la persistance `vuex-persistedstate` n'est pas encore remplacée).
- **Middlewares** `auth` (remplace celui d'`auth-next` : redirection vers `/sign-in`), `admin`, `gymAdmin` en `defineNuxtRouteMiddleware`, même logique.
- **`definePageMeta` dans un `<script>` classique** (pas `<script setup>`) : fonctionne. Les options de page Nuxt 2 (`middleware: ['auth']`) se convertissent donc sans réécrire les pages en `<script setup>`.
- Pages de test : `/poc/session` (middleware `auth` : utilisateur·ice, expirations, boutons « appel protégé », « jeton invalide puis appel » qui doit déclencher le rafraîchissement automatique sur 401, « rafraîchir », `fetchUser`, déconnexion) et `/poc/admin` (middlewares `auth` + `admin`) ; pages d'erreur minimales `/errors/right-required` et `/errors/session-expired`.
- ActionCable n'est pas porté (phase 5) : `this.$cable?.subscribe(...)` dans la copie de `SignInForm`.

**Vérifié (build de production, rendu serveur)** : `/sign-in` rendu avec son `head()` (titre « Me connecter », `og:url`) ; `/poc/session` et `/poc/admin` sans session → redirection 302 vers `/sign-in` côté serveur. Nouveau : Nuxt 4 signale au build les `<nuxt-link>` vers une page inexistante (ici `/reset-password`, non portée).

**Incident pendant les vérifications** : le port 4501 était déjà occupé par le `npm run dev` lancé pour le test de la 0.a ; ma commande d'arrêt visait « le processus sur 4501 » et l'a arrêté. Les vérifications ont été refaites sur un serveur lancé et arrêté par son propre identifiant de processus.

**Tests navigateur** (`npm run dev` dans `poc-nuxt4`, console ouverte)
- [x] P1 · `/sign-in` : connexion avec un vrai compte → arrivée sur `/poc/session` avec nom, e-mail, expirations ; mauvais mot de passe → alerte rouge en haut à droite (`AppAlert`) ; voile de chargement pendant la connexion
- [x] P1 · `/poc/session` : « Appel protégé » OK ; « Jeton invalide puis appel protégé » → l'appel réussit quand même (rafraîchissement automatique), la date d'expiration du jeton change
- [x] P1 · F5 sur `/poc/session` : toujours connecté·e (session relue côté serveur) ; « Se déconnecter » → retour à `/`, « non connecté·e », `/poc/session` renvoie vers `/sign-in`
- [x] P2 · `/poc/admin` : accessible avec un compte super admin, sinon `/errors/right-required`
- [x] P2 · Retour arrière : après connexion sur le PoC (4501), recharger l'app Nuxt 2 (4500) → toujours connecté·e (mêmes cookies)

### 0.c — Layout et page falaise — fait le 06/12/2026

**Concern → composable (modèle pour les 39 concerns)** : `app/concerns/CragConcern.js`
- Vue 3 ne fusionne pas l'option `setup` d'un mixin. Le chargement passe dans un composable `useCragConcern()` (`useAsyncData`, clé réactive `crag-<id>`, `lazy: true`), appelé par la page : `setup () { return useCragConcern() }`. Le reste du concern (computed, `head()`, bloc `i18n`) reste un mixin, sans changement.
- Correspondances : `this.crag` inchangé ; `$fetchState.pending` → `cragPending` (un nom en `$` n'est pas exposé par `setup`) ; `this.$fetch()` → `refreshCrag()`. 23 usages de `$fetchState` à convertir.
- `lazy: true` reproduit Nuxt 2 : le serveur attend l'API (page complète, données dans le payload, pas de squelette dans le HTML) ; la navigation côté client affiche le squelette.
- Le `head()` et le bloc `i18n` déclarés dans le mixin fonctionnent (titre « Montiroche, escalade en Vosges », description, Open Graph, `preload`).
- `concerns` n'est plus partagé par alias ; `assets` l'est (icônes Oblyk, polices).

**Pages** : `pages/crags/[cragId]/[cragName].vue` (en-tête, `<NuxtPage :crag>` à la place de `<nuxt-child :crag>`, les props passent) et `[cragName]/index.vue`, limitée à `CragHead` + `CragDescription`. `scrollToTop: true` → `definePageMeta({ scrollToTop: true })`.

**Layout** : `AppBar`, `AppDrawer` (+ `AppEnvironmentSwitch`, `AppDrawerUser`, `AppDrawerAccount`, `AppDrawerFind`, `AppDrawerAbout`, `AppDrawerTool`, `AnimateOblykLogo`), `AppBottomNavigation`, snackbar global, thème.
- Non portés (PoC) : recherche globale (champ factice), `AppToolBar` (notifications, profil, connexion, localisation), `MyGyms`, `MyOrganizations`, pied de page, ActionCable, PWA, géolocalisation, `GoToCragModal`, `QrCodeBtn` ; sur la page falaise : ascensions, topos, grimpeur·euses autour, articles, chiffres, commentaires, versions.

**Décisions techniques**
- **`vue-lazy-hydration` → hydratation différée native** : `defineLazyHydrationComponent('if', () => import(...))` + `:hydrate-when="drawer"` remplace `<lazy-hydrate never :trigger-hydration="drawer">`. La macro fonctionne dans un `<script>` classique. Le menu reste rendu côté serveur (liens visibles pour le SEO). Les autres stratégies (`visible` = `when-visible`, `idle`, `never`…) existent. Pour le retrait de `vue-lazy-hydration` (reporté en phase 2) : pas de remplaçant externe nécessaire.
- **Composants asynchrones** : `const X = () => import(...)` n'est plus reconnu comme composant en Vue 3 → `defineAsyncComponent(() => import(...))`. **133 occurrences dans 88 fichiers**, conversion mécanique (script).
- **Pinia dans l'Options API** : `computed: { ...mapStores(useThemeStore) }` → `this.themeStore.getTheme`, `this.oblykEnvironmentStore.pushHubs(…)`, et les watchers `'$store.state.theme.theme'` → `'themeStore.theme'`. Stores portés : `oblykEnvironment`, `theme`, `appSnackbarPusher` (mêmes noms).
- **Persistance (remplace `vuex-persistedstate`, sans dépendance)** : `plugins/05.persisted-state.client.js`, même clé `localStorage` « vuex », un objet par store. En production (même origine), les préférences enregistrées par Nuxt 2 (thème, hubs) seront reprises, et inversement. L'état enregistré est appliqué **après l'hydratation** pour éviter les écarts serveur/client (Nuxt 2 réappliquait déjà le thème 300 ms après le montage).
- **Thème** : `$vuetify.theme.dark = …` → `$vuetify.theme.change('dark')`, lecture `$vuetify.theme.current.dark` (25 usages de `theme.dark`). Classes CSS `.theme--dark` / `.theme--light` → `.v-theme--dark` / `.v-theme--light` (58 occurrences).
- **CSS globale** : `assets/main.scss` copié dans `app/styles/main.scss` (polices `~assets/` → `~/assets/`, classes de thème). Les sélecteurs sur les classes internes de Vuetify 2 (`.v-list-item__icon`, `.v-input__prepend-inner`…) ne correspondent plus. Les variables SASS (`assets/variables.scss` : arrondis 15px, élévation 0) ne sont pas encore reportées : les arrondis diffèrent. Fichiers statiques : `dir.public` pointé sur `static/`.
- **Vuetify 4 (en plus de la 0.b)** :
  - `v-list-item-icon` / `v-list-item-content` → props `prepend-icon` / `title` (224 `v-list-item-icon`) ;
  - `v-list-group` : activateur `#activator="{ props }"` avec un `v-list-item v-bind="props"`, `no-action` supprimé ;
  - activateurs `#activator="{ on, attrs }"` + `v-on="on"` → `#activator="{ props }"` + `v-bind="props"` (108 occurrences) ;
  - `v-menu offset-y` supprimé ; `v-subheader` → `v-list-subheader` ; `dense` → `density="compact"` ;
  - `app` supprimé sur `v-app-bar` / `v-navigation-drawer` / `v-bottom-navigation` ;
  - `v-snackbar` : `#action="{ attrs }"` → `#actions` ;
  - `v-alert text` → `variant="tonal"` ; `v-footer padless` → classes ;
  - `exact-path` → `exact` ; `fab` supprimé ; `large` / `x-small` → `size` ;
  - `v-icon left/right` → `start/end` ;
  - `v-img dark` → `v-theme-provider theme="dark"` ;
  - `col-12 col-md-6` en classe → `cols="12" md="6"` ;
  - `blue--text text--darken-1` → `text-blue-darken-1` ;
  - `v-bottom-navigation` : l'icône passe avant le libellé dans le bouton.

**Vérifié (build de production, rendu serveur, serveur lancé sur 4511 et arrêté par son identifiant)**
- `/crags/1/test`, `/crags/2/test`, `/crags/3/test` → 200 avec le titre de la falaise ; contenu de la falaise dans le HTML, sans squelette ; données dans le payload (`crag-1`) ; menu latéral présent dans le HTML.
- Lint : seules erreurs restantes = `no-undef` sur les auto-imports Nuxt (`useAsyncData`, `definePageMeta`, `defineNuxtPlugin`…), attendues avec la configuration ESLint Nuxt 2 (à remplacer par `@nuxt/eslint` en phase 2).

**Anomalies constatées**
- **Falaise inexistante** (`/crags/999999999/x`) : réponse **200** avec squelette infini et titre « , escalade en ». En Nuxt 2, `$fetchState.error` n'était pas géré non plus (le gabarit utilisait `crag` à `null`). Proposition à valider : dans les composables de concern, `throw createError({ statusCode: 404 })` quand l'API répond 404 (vraie page d'erreur et statut 404 pour les moteurs de recherche).
- **`$vuetify.display.mobile` vaut `true` au rendu serveur** (constat de la 0.a, désormais visible) : sur ordinateur, la barre du haut n'est pas dans le HTML et apparaît après l'hydratation (saut de mise en page). Même défaut qu'avec Nuxt 2 (`breakpoint.mobile`). À traiter en phase 2 (indices client `ssrClientHints` de vuetify-nuxt-module, ou détection par en-tête `User-Agent`). 66 usages de `breakpoint`.
- `marked` (pour `MarkdownText`) est trouvé dans le `node_modules/` racine (pas de nouvelle dépendance dans le PoC) ; même chose pour les autres bibliothèques sans Vue.

**Tests navigateur** (`cd poc-nuxt4 && npm run dev`, puis une page falaise : même chemin que sur l'app Nuxt 2, port 4501, par ex. http://localhost:4501/crags/1/montiroche)
- [ ] P1 · Page falaise rechargée (F5) : en-tête (retour, onglets avec compteurs), bandeau photo avec nom, ville, boutons, puis bloc « Informations » (style, voies, orientation, rocher, saisons, pluie, approche, carte statique). Pas d'erreur d'hydratation dans la console
- [ ] P1 · Titre de l'onglet = « <falaise>, escalade en <région> »
- [ ] P1 · Menu (bouton ☰) : s'ouvre, liens cliquables, groupes « Ascensions », « Projet », « Boîte à outils » dépliables ; logo animé au clic sur « Oblyk »
- [ ] P1 · Navigation côté client : depuis le menu ou l'accueil, aller sur une autre falaise (changer l'id dans l'URL puis lien) → squelette puis contenu, titre mis à jour
- [ ] P2 · Connecté·e : étoile d'abonnement à côté du nom (s'abonner / se désabonner), menu ⋮ (Modifier), bouton « Partager » (fenêtre, copie du lien)
- [ ] P2 · Thème sombre (localStorage n'est pas partagé entre les ports 4500 et 4501, contrairement aux cookies) : dans la console du PoC, `localStorage.setItem('vuex', JSON.stringify({ theme: { theme: 'dark' } }))` puis F5 → thème sombre appliqué juste après le chargement, sans erreur d'hydratation ; remettre `'light'` ensuite
- [ ] P2 · Mobile (outils de développement, mode appareil) : barre de navigation du bas, bouton Menu
- [ ] P3 · Aspect : noter les écarts visuels marquants avec Nuxt 2 (arrondis, espacements, couleurs) pour le chantier de la phase 2

### 0.d — Carte Leaflet — fait le 06/12/2026

**Carte choisie** : `LeafletMap` sur `/maps/crags` (le lien « Voir sur la carte » de la page falaise). C'est la carte principale et la plus complète : regroupement des marqueurs (`leaflet.markercluster`), `leaflet-textpath`, contrôles Vue déplacés dans la carte (`addVueControl`), popups HTML avec `$router.push`, filtres, outil « magique » (Nominatim, soleil avec `suncalc`, sélecteurs de date et d'heure).

**Fichiers portés** (dans `poc-nuxt4/app/`) : `components/maps/LeafletMap.vue` (script de la phase 1 quasi inchangé, gabarit en Vuetify 4), `leafletControls/LeafletLayerSelector`, `LeafletLegend`, `LeafletLocalizationCenter`, store Pinia `geolocation`, page `pages/maps/crags.vue`. `MapPopupHelpers`, `MapMarkerHelpers`, `LeafletHelpers` et `osm-nominatim` sont réutilisés **sans copie** : la préparation de la phase 1 suffit.

**Constats**
- **Le travail de la phase 1 tient en Vue 3** : objets Leaflet hors de `data()`, couches pilotées par des watchers, `addVueControl(this.$refs.x.$el)`. Les seules modifications du script : `$store` → Pinia (`mapStores(useGeolocationStore)`), `beforeDestroy` → `beforeUnmount`, modèle du sélecteur de date.
- **`<client-only>` à la racine de `LeafletMap` empêchait la création de la carte** : en Vue 3, quand `<client-only>` affiche son contenu, seul son propre rendu est relancé et le hook `updated` de `LeafletMap` (qui créait la carte) n'est jamais appelé. Retiré ; la carte est créée dans `mounted`. Les 14 utilisations de `<leaflet-map>` sont déjà dans un `<client-only>` côté page. `LeafletMap` est le seul composant qui s'appuyait sur `updated`.
- **Plugins Leaflet avec Vite** : `leaflet.markercluster` et `leaflet-textpath` s'attachent au `L` global. Le paquet `leaflet` (UMD) pose `window.L` et l'ordre des imports est respecté dans le bundle de production (vérifié dans le fichier généré). Leaflet n'est jamais exécuté côté serveur : la carte est un composant asynchrone affiché seulement après le montage (`/maps/crags` rendu en 200 sans erreur, sans carte dans le HTML).
- **Commentaire en tête de `<template>`** : en Vue 3 il crée une racine multiple (fragment) en mode dev. `$el` ne désigne plus l'élément (les contrôles Leaflet auraient reçu un nœud vide) et les attributs `class` ne sont plus transmis. Commentaires déplacés hors de `<template>` dans tous les fichiers du PoC. Dans l'app Nuxt 2, un seul fichier est concerné (`pages/gyms/_gymId/_gymName/spaces/_gymSpaceId/_gymSpaceName/index.vue`).
- **`model: { prop, event }`** (ajouté en phase 1 pour garder `v-model` en Vue 2 avec `modelValue`) n'a plus d'effet en Vue 3, `modelValue` / `update:modelValue` suffisent : l'option peut être supprimée partout en phase 2.
- **Vuetify 4 (en plus des 0.b et 0.c)** :
  - `v-select` : items `{ value, text }` → `item-title="text"` (`title` par défaut) ; slot `#selection="data"` (`data.item`) → `#chip="{ item, props }"` (`item.raw`) ;
  - `v-radio-group @change` → `@update:model-value` ; `light` → `theme="light"` ;
  - `v-list-item-action` → slot `#append` ;
  - `v-date-picker` : modèle `Date` au lieu d'une chaîne `AAAA-MM-JJ` ; `v-time-picker` est sorti des « labs », `format="24hr"` inchangé.
- **Anomalie bloquante en dev (signalée au test navigateur, non corrigée à la demande de l'utilisateur·ice)** : « ReferenceError: require is not defined » au chargement de la carte. `mixins/DateHelpers.js` (code partagé Nuxt 2, importé par `MapPopupHelpers`) charge luxon par `const { DateTime } = require('luxon')` dans un module ES. Webpack (Nuxt 2) et le build de production Nuxt 4 convertissent ce mélange ; le serveur de dev Vite envoie le fichier tel quel au navigateur (vérifié : `/_nuxt/@fs/.../mixins/DateHelpers.js` contient `require`). Seul le rendu côté client est touché (`/maps/crags` et la page falaise répondent 200 côté serveur). Correction à faire en phase 2 (ou en préparation sur Nuxt 2) : `import { DateTime } from 'luxon'` dans `mixins/DateHelpers.js`, `components/contests/ContestMyStep.vue` et `components/contests/ContestJudgeStep.vue` (3 occurrences, `require(` n'apparaît nulle part ailleurs dans `components`, `pages`, `layouts`, `mixins`, `services`, `concerns`, `store`, `plugins`). Leçon : la vérification par le build de production ne suffit pas, il faut aussi charger les pages en dev.
- Les dépendances de la carte (`leaflet`, `leaflet.markercluster`, `leaflet-textpath`, `suncalc`) sont prises dans le `node_modules/` racine (pas de nouvelle dépendance dans le PoC).
- Non porté : `LocalizationPopup` (le bouton « me localiser » émet `ShowLocalizationPopup` sans destinataire dans le PoC).
- **Anomalie Nuxt 2 reprise telle quelle** : l'action `deactivateLocation` du store `geolocation` remet `latitude` à `null` deux fois et jamais `longitude` (`IAmGeolocated` reste vrai si la longitude était connue). Commentée dans le port, non corrigée.

**Vérifié** : build de production ; lint sans erreur hors `no-undef` des auto-imports Nuxt ; rendu serveur de `/maps/crags?lat=…&crag_id=1` (200, titre, en-tête de page) sur un serveur lancé sur 4511 et arrêté par son identifiant.

**Tests navigateur** (`npm run dev` dans `poc-nuxt4`, console ouverte)
- [ ] P1 · Depuis une page falaise, « Voir sur la carte » → `/maps/crags` : la carte s'affiche centrée sur la falaise, les fonds de carte se chargent, aucune erreur dans la console
- [ ] P1 · Marqueurs regroupés (cercles avec nombre) qui se séparent au zoom ; clic sur une falaise → popup → lien vers la page falaise (navigation interne, sans rechargement)
- [ ] P1 · Contrôles en haut à droite : zoom +/−, choix du fond (le fond change, mémorisé au rechargement), légende en bas à droite
- [ ] P2 · Filtres : style (puce dans le champ), altitude, orientations, cotation → les marqueurs se mettent à jour ; « Réinitialiser »
- [ ] P2 · Clic sur la carte → carte « magique » avec l'adresse (Nominatim) ; « Soleil » → frise jour/nuit et curseur, soleil et rayon sur la carte ; date et heure dans la fenêtre (calendrier et horloge Vuetify 4)
- [ ] P2 · Quitter la carte puis revenir (retour arrière) : la carte se recrée sans erreur (destruction propre)
- [ ] P3 · Zoom ≥ 14 : éléments supplémentaires (parkings, approches, secteurs) chargés

### Bilan de la phase 0 — 06/12/2026

**Conclusion : la migration vers Nuxt 4 + Vuetify 4 est faisable avec l'approche retenue.** On garde l'Options API. `$axios`, `$auth` et `$bus` sont recréés avec la même interface. Les concerns sont découpés en mixin + composable. Le code commun préparé en phase 1 (`services/`, `mixins/`, `lang/`, aides Leaflet) a été réutilisé sans copie. Aucun point bloquant n'a été trouvé. Le travail restant est surtout du volume, en grande partie mécanique.

**Validé dans le PoC**

| Sujet | Résultat | Preuve |
|---|---|---|
| Socle Nuxt 4.7 / Vue 3.5 / Vite 8 / Vuetify 4.3 / Pinia / i18n 10 | OK | 0.a, test navigateur |
| `AppEnv` (lot 1.6) via `vite.define` | OK sans modification | 0.a |
| `head()` des composants et des mixins (`hid` compris) | OK avec un plugin mixin global (`defineNuxtComponent` ne convient pas) | 0.a, 0.c |
| i18n legacy : `$t`, blocs `i18n: {}` des composants et des mixins | OK (`bundle.compositionOnly: false`) | 0.a, 0.c |
| `$auth` maison : connexion, rafraîchissement sur 401, déconnexion, session relue au rendu serveur, mêmes cookies que Nuxt 2 (retour arrière possible) | OK | 0.b, test navigateur |
| Middlewares (`definePageMeta` dans un `<script>` classique) | OK | 0.b |
| Pinia en Options API (`mapStores`), persistance compatible `vuex-persistedstate` sans dépendance | OK | 0.b, 0.c |
| Concern → mixin + composable `useAsyncData` (`lazy`) : rendu serveur complet, squelette en navigation client | OK | 0.c, test navigateur |
| `vue-lazy-hydration` → hydratation différée native (`defineLazyHydrationComponent`) | OK, pas de remplaçant externe | 0.c |
| Pages imbriquées (`<NuxtPage :crag>`), `scrollToTop` | OK | 0.c |
| Leaflet de la phase 1 en Vue 3 (markercluster, textpath, contrôles Vue, popups) | Build et rendu serveur OK ; **test navigateur bloqué en dev** par `require('luxon')` | 0.d |

**Volume à convertir (app Nuxt 2 : 945 fichiers `.vue`, dont 312 pages et 628 composants)**

| Changement | Occurrences | Méthode |
|---|---|---|
| `const X = () => import()` → `defineAsyncComponent` | 133 / 88 fichiers | script |
| `beforeDestroy` → `beforeUnmount` | 41 | script |
| `$store.dispatch / getters / state` → Pinia (`mapStores`) | 55 + 52 + 26 / ~60 fichiers, 10 modules | script + relecture |
| `$tc` (absent de vue-i18n 11) → `$t` avec pluriel | 153 / 74 fichiers | script |
| Concerns `fetch()` → mixin + composable ; `$fetchState` | 36 `fetch()`, 23 `$fetchState` | à la main (modèle `CragConcern`) |
| Noms de fichiers de pages `_id` → `[id]`, `<nuxt-child>` → `<NuxtPage>` | 312 pages, 16 `nuxt-child` | script |
| `.sync` | 2 (`:return-value.sync` de `v-menu`, prop supprimée en Vuetify 4) | avec la réécriture des sélecteurs de date |
| `require(` dans des modules ES | 3 | à la main |
| Lignes `model: { prop, event }` (phase 1) | à supprimer | script |
| Vuetify : `outlined`, `dense`, `text`, couleurs `--text` | 678, 155, 464 / 229 fichiers… | `eslint-plugin-vuetify` (à vérifier pour Vuetify 4) puis relecture |
| Vuetify : `<v-icon>{{ mdi }}</v-icon>` | ~2 500 / 458 fichiers | fonctionne encore, conversion facultative |
| Vuetify : `v-list-item-icon` / `-content`, activateurs `{ on, attrs }` | 448 + 286, 108 / 87 fichiers | à la main |
| Vuetify : classes CSS `.theme--dark`, `$vuetify.breakpoint` / `.theme` | 58, 66, 25 | script |
| Composants Vuetify aux API très changées : `v-data-table`, `v-stepper`, `v-expansion-panel`, `v-tabs`, `v-file-input`, `v-date-picker` | 30, 58, 84, 53, 24, 6 | à la main, par domaine |
| Styles qui ciblent les classes internes de Vuetify 2 ; variables SASS (`assets/variables.scss`) | `main.scss` + styles des composants | à la main, revue visuelle |

**Non couvert par le PoC (risques à traiter en phase 2)**
- **Dépendances Nuxt 2 / Vue 2 à remplacer** :
  - `vue-chartjs` 3 + `chart.js` 2 (41 fichiers) → `vue-chartjs` 5 + `chart.js` 4 (API des options changée) ;
  - `actioncable-vue` (24 `$cable`) → version Vue 3 ;
  - `vue-cropper`, `@chenfengyuan/vue-qrcode` → versions Vue 3 ;
  - `@nuxtjs/pwa`, `@nuxtjs/sentry`, `nuxt-matomo`, `@nuxtjs/robots`, `@nuxtjs/localforage`, `nuxt-route-meta`, `@nuxtjs/dotenv` → équivalents Nuxt 4 ou code direct.
  - `three`, `panzoom`, `luxon`, `marked`, `suncalc`, `jsona` sont indépendants de Vue.
- **Routage** : le module `modules/router.orphan.js` (pages `orphanRoute`) est à réécrire avec le hook `pages:extend`.
- **Layouts et erreurs** : `contest`, `print`, `blank`, `error` (→ `error.vue` à la racine), middleware global `maintenance`.
- **ESLint** : configuration `@nuxt/eslint` (auto-imports) à mettre en place ; la CI lance `npm run lint`.
- **Déploiement** : Capistrano construit sur le serveur et relance `oblyk-app@<port>`. Nuxt 4 démarre avec `node .output/server/index.mjs` : unités systemd et script de build à adapter.

**Anomalies ouvertes (documentées, non corrigées)**
1. `require('luxon')` dans `mixins/DateHelpers.js` et 2 composants Contest : bloque ces pages en dev Vite. **Corrigé au lot 1.9.**
2. Falaise inexistante : 200 + squelette infini (déjà mal géré en Nuxt 2). Proposition : `createError({ statusCode: 404 })` dans les composables de concern.
3. `$vuetify.display.mobile` vrai au rendu serveur : saut de mise en page sur ordinateur (déjà le cas en Nuxt 2).
4. `deactivateLocation` (store `geolocation`) ne remet pas `longitude` à `null`.
5. i18n : mode legacy déprécié (sera retiré dans une version future de `@nuxtjs/i18n`) ; avertissements « Fall back to translate with root locale » pour les composants à bloc `i18n`.

**Proposition pour la suite (à décider)**
- **Préparation sur Nuxt 2** (fusionnable dans `master`, comme la phase 1) : `require` → `import` ; suppression du commentaire en tête de `<template>` (1 fichier). → fait : lot 1.9.
- **Phase 2 sur une branche dédiée, en place** (pas dans `poc-nuxt4/`), à partir de `master` :
  1. socle (dépendances, `nuxt.config`, plugins et stores repris du PoC, ESLint Nuxt 4) ;
  2. conversions par script (tableau ci-dessus) ;
  3. Vuetify automatique puis à la main, domaine par domaine (outdoor, indoor, communauté, compétitions, admin salles) ;
  4. concerns → composables ;
  5. dépendances tierces ;
  6. déploiement.
  - Un test navigateur par domaine, comme pour la phase 1.
- **PoC** : garder la branche `poc/nuxt4` comme référence pendant la phase 2 (les fichiers portés y servent de modèles), après avoir rapatrié ce fichier.

## Phase 2 — migration de l'application (branche `devel/nuxt4`)

Décisions du 06/12/2026 :
- **Branche** : `devel/nuxt4`, créée depuis `devel/upgrade-nuxt` (phase 1) avec le lot 1.9 non commité. Le dossier `poc-nuxt4/` reste non suivi, comme référence ; les fichiers du PoC servent de modèles.
- **Structure** : fichiers d'abord gardés en place (`srcDir: '.'`) ; **décision revue le 07/12/2026** : passage à la structure Nuxt 4 (`app/`, `public/`, `i18n/locales/`), voir « Lot 2.4 bis ».
- **Dépendances** : accord donné pour **toutes** les dépendances de la phase 2 (socle et bibliothèques tierces), listées dans le compte rendu du lot 2.1.

L'application ne fonctionnera entièrement qu'à la fin de la phase : chaque lot est vérifié par build, lint (à partir du 2.1) et pages témoins en dev et en production.

| Lot | Contenu | État |
|---|---|---|
| 2.1 | Socle : dépendances, `nuxt.config.ts`, plugins (`$bus`, `$axios`, `$auth`, `head()`, persistance), stores Pinia, middlewares, i18n, ESLint | Fait le 06/12/2026 (build OK, pages en 500 jusqu’aux lots 2.2–2.3) |
| 2.2 | Routage : renommage des pages (`_id` → `[id]`), routes « orphelines » (`orphanRoute`), options de page → `definePageMeta`, défilement (`router.options`), `<nuxt-child>` → `<NuxtPage>`, layouts et page d'erreur | Fait le 06/12/2026 (pages en 500 jusqu'au lot 2.3 : `$vuetify.breakpoint`) |
| 2.3 | Conversions Vue 3 par script : `defineAsyncComponent`, `beforeUnmount`, `model:`, `$store` → Pinia, `$tc`, `$vuetify.breakpoint` / `.theme`, `.theme--*` | Fait le 06/12/2026 (pages sans paramètre rendues côté serveur) |
| 2.4 | Concerns `fetch()` → mixin + composable `useAsyncData` (39 concerns, 36 `fetch()`) | Fait le 06/12/2026 (pages de ressources rendues côté serveur) |
| 2.4 bis | Structure Nuxt 4 : sources dans `app/`, `static/` → `public/`, `lang/` → `i18n/locales/` (déplacements seuls) | Fait le 07/12/2026 |
| 2.5 | Vuetify 4 : correction automatique (`eslint-plugin-vuetify`), puis à la main par domaine (commun, outdoor, indoor, communauté, compétitions, admin salles…) | Codé le 07/12/2026, en vérification (voir « État au 07/12/2026 » dans la section du lot) |
| 2.6 | Bibliothèques tierces : graphiques (fait le 07/12/2026, avancé : voir « Correctifs après le test du lot 2.4 bis »), ActionCable (fait au lot 2.4), recadrage, QR code, localforage, PWA, Sentry, Matomo, robots | Codé le 07/12/2026, en vérification (voir « Lot 2.6 ») |
| 2.7 | Finitions : règles ESLint, CI, Docker / Makefile, Capistrano / systemd, `AGENTS.md` | Codé le 07/12/2026 ; reste le déploiement serveur (voir « Lot 2.7 ») |

### Lot 2.1 — Socle — fait le 06/12/2026

**Dépendances** (accord du 06/12/2026 ; `node_modules` puis `package-lock.json` supprimés avec accord, car npm refusait de résoudre l'ancien arbre ESLint 7 ; lock régénéré par npm) :
- Ajoutées : `nuxt` ^4.7.1, `vue` ^3.5.47, `vuetify` ^4.3.6, `vuetify-nuxt-module` ^1.0.0-rc.7, `@nuxtjs/i18n` ^10.8.0, `pinia` ^4.1.0, `@pinia/nuxt` ^1.0.3, `axios` ^1.22.0, `@sentry/nuxt`, `@vite-pwa/nuxt`, `vue-chartjs` ^5 et `chart.js` ^4, `@chenfengyuan/vue-qrcode` ^2, `vue-cropper` ^1.1 (version Vue 3), `actioncable-vue` ^3 ; en développement : `@nuxt/eslint`, `eslint` ^10, `eslint-plugin-vuetify` ^2.7, `sass`.
- Retirées : `@nuxtjs/axios`, `@nuxtjs/auth-next`, `@nuxtjs/pwa`, `@nuxtjs/sentry`, `@nuxtjs/robots`, `@nuxtjs/localforage`, `@nuxtjs/vuetify`, `nuxt-matomo`, `vuex`, `vue-lazy-hydration`, la configuration ESLint `@nuxtjs/*` (ESLint 7) et les `overrides` Nuxt 2.
- `@mdi/js` **gardé en v6** : passer en v7 renommerait des icônes ; à revoir plus tard si besoin.
- `@nuxtjs/robots` remplacé par une route Nitro (`server/routes/robots.txt.js`, tout interdire si `VUE_APP_OBLYK_APP_STAGING=true`). Matomo sera un plugin écrit à la main (lot 2.6). `localforage` est utilisé directement (branchement au lot 2.6).
- `package.json` : `"type": "module"` ; scripts `dev`, `build`, `start` (`node .output/server/index.mjs`), `preview`, `postinstall` (`nuxt prepare`), `lint` (`eslint .`).

**Fichiers** :
- `nuxt.config.js` → `nuxt.config.ts` : `srcDir: '.'`, `dir.public: 'static'`, port et hôte du serveur de dev, `head` global, Vuetify (thèmes repris de `vuetify.options.js`, supprimé), i18n en API legacy (`i18n/i18n.config.ts`, fichiers toujours dans `lang/`), variables `VUE_APP_*` fixées au build via `vite.define` (comme webpack en Nuxt 2, lot 1.6).
- `app.vue` : `NuxtLoadingIndicator` (ancienne option `loading`) + `NuxtLayout` / `NuxtPage`.
- Plugins numérotés pour garder l'ordre : `00.vuetify-locale`, `01.event-bus`, `02.axios`, `03.auth`, `04.options-head` (méthode `head()` des composants), `05.persisted-state.client`, `06.actioncable.client`. Repris du PoC sauf ActionCable.
- `store/` (Vuex) → `stores/` (Pinia), mêmes noms : les 6 du PoC + `ascentsPusher`, `contestToken`, `local`. Dans `ascentsPusher`, les getters qui portaient le même nom que l'état ont été retirés (interdit en Pinia) : lire l'état directement.
- Middlewares : `maintenance.global.js` (global), `auth`, `admin`, `gymAdmin` (`defineNuxtRouteMiddleware`).
- `modules/router.orphan.js` réécrit en module Nuxt 4 (`pages:resolved`, clé `orphanRoute` extraite de `definePageMeta`) ; sans effet tant que les pages n'utilisent pas `definePageMeta` (lot 2.2).
- `eslint.config.mjs` (config plate `@nuxt/eslint`) remplace `.eslintrc.js` ; `poc-nuxt4/`, `dist/`, `.output/` ignorés. `.gitignore` : `.output`, `.data`.
- `assets/main.scss` : `~assets/` → `~/assets/` (polices).

**Corrections nécessaires au build** (compilation des 946 `.vue` avec `@vue/compiler-sfc` : 0 erreur) :
- `<template v-for>` : clé déplacée sur le `<template>` (13 endroits : listes de voies par groupe, liste de l'espace, spray wall, classements de contests et championnats, croix multiples).
- `CragRouteDifficultyModal` et `CragRouteNoteModal` : texte `{{ cragRoute.votes }}` placé à côté d'un slot nommé, **jamais affiché en Vue 2** (ignoré) et interdit en Vue 3 → retiré.
- `HomeHeader.vue` : `srcset` statique de `v-img` lié dynamiquement (sinon le module Vuetify le traite comme un import).
- `panzoom` : `import * as panzoom` → import par défaut (module CommonJS, non appelable sinon) dans `GymRoutePicture`, `PhotoViewerVImg`, `SprayWallPanzoomMixin`.
- `vue-lazy-hydration` → hydratation différée native de Nuxt : `AppFooter` (au survol de l'écran : `visible`), `AppBarProfil` (`interaction`), `AppDrawer` dans le layout (`hydrate-when="drawer"`). **Temporaire** : sur la page falaise (6 blocs) et `escalade-autour-de` (3 blocs), les `<lazy-hydrate>` ont été retirés (rendu normal) ; à remettre au lot 2.4 avec la conversion des concerns.

**Vérifications** :
- `npm run build` : OK. Avertissements restants : 113 `NUXT_B4025` (« lien ne correspondant à aucune route » : les pages `_id` ne sont pas encore renommées, lot 2.2), dépréciations `css.devSourcemap` et types i18n legacy, `::v-deep` (lot 2.5), `<tr>` enfant direct de `<table>` (4, lot 2.5), messages i18n contenant du HTML (signalés par `unplugin-vue-i18n`, rendu inchangé grâce à `warnHtmlMessage: false`).
- Serveur de production et serveur de dev (ports 4511 et 4512, arrêtés) : les plugins démarrent, `/robots.txt` répond 200 ; **toutes les pages répondent 500** (`this.$store` dans `layouts/default.vue`) : attendu jusqu'aux lots 2.2 (layouts) et 2.3 (`$store` → Pinia). Pas d'erreur `require` en dev.
- `npm run lint` (nouvelle config) : **226 erreurs, 56 avertissements** dans 177 fichiers, presque tous du ressort des lots suivants : `model:` obsolète (71), `beforeDestroy` (38), `v-html` sur composant (38), variables inutilisées (39), `v-slot` / événements en kebab-case (52, avertissements), attributs inutiles sur `<template>` (16), noms de composant d'un seul mot (7), `process.client` (3), `.sync` (2). Le lint ne bloquera la CI qu'au lot 2.7.

**Anomalies relevées (non corrigées)** :
- `const query = { ...this.$route.query } || {}` : le `|| {}` ne sert jamais (6 fichiers : `GymRouteInfo`, `GymRouteListItem`, `GymSpaceRouteList`, `GymSpacePlan`, `GymSpaceThreeD`, page espace). Sans effet.
- Blocs vides (`ShareBtn.vue:138`, `plugins/03.auth.js:68`), affectations inutiles (`DateHelpers.js:55`, `ThreeJsMixin.js:121`), expression sans effet (`DateOfBirthInput.vue:81`) : relevés par les nouvelles règles, à trier au lot 2.7.
- `npm audit` : 10 vulnérabilités (9 modérées, 1 haute), **toutes dans des outils de build** (`tar` via `nitropack` → `@vercel/nft`, `minimatch` via `archiver` / ESLint), pas dans le code livré au navigateur ni au serveur. À revoir quand Nuxt publiera une mise à jour.
- `ecosystem.config.js.example` est en CommonJS : avec `"type": "module"` il faudra le renommer en `.cjs` (lot 2.7).
- Le serveur de dev Nuxt 2 éventuellement lancé (port 4500) ne fonctionne plus : `node_modules` contient maintenant Nuxt 4.

**Test navigateur** : rien de testable côté pages avant les lots 2.2 / 2.3. Seul `/robots.txt` peut être vérifié (`npm run dev`, puis http://localhost:4500/robots.txt).

### Lot 2.2 — Routage, layouts et page d'erreur — fait le 06/12/2026

**Pages** (script `convert-pages.mjs`, compilation des 946 `.vue` ensuite : 0 erreur) :
- **101 fichiers et dossiers renommés** `_param` → `[param]` (ex. `pages/crags/[cragId]/[cragName].vue`). Les noms de paramètres ne changent pas (`$route.params.cragId`). Renommage par `mv` : git détecte les renommages, l'historique reste suivi.
- **Options de page → `definePageMeta({ … })`**, placé juste avant `export default` : `meta: { orphanRoute: true }` (127), `middleware` (145, `'gymAdmin'` devient `'gym-admin'` : nom donné par Nuxt 4 au fichier `middleware/gymAdmin.js`), `scrollToTop` (38), `layout` (13).
- `meta: { test: true }` dans `contact.vue` et `delete-account.vue` : **supprimé**, lu nulle part (reste de test).
- `<nuxt-child>` → `<nuxt-page>` (16) ; `:key` → `:page-key` (même rôle : recréer la page enfant quand la clé change).
- Routes « orphelines » : le module `modules/router.orphan.js` (chargé automatiquement par Nuxt, dossier `modules/`) remonte bien les pages `orphanRoute` à la racine (vérifié dans la table des routes du build : ex. `/crags/:cragId()/:cragName()/edit`). Même limite qu'en Nuxt 2 : seuls les enfants directs d'une route racine sont traités.

**Défilement** : `app/router.scrollBehavior.js` (copie du comportement Nuxt 2) → `app/router.options.js`. Même règle : page simple → en haut (sauf `scrollToTop: false`) ; page enfant dans le même parent (onglets falaise, salle…) → on garde la position, sauf `scrollToTop: true`. Retour arrière : position enregistrée ; ancres gérées. Sans ce fichier, Nuxt 4 remonterait en haut à chaque changement d'onglet.

**Layouts** :
- `<Nuxt />` → `<slot />` (4 layouts). `print.vue` : `<slot>` enveloppé dans un `<div>` (un layout doit avoir un seul élément racine).
- `default.vue` et `contest.vue` : `$store` → stores Pinia (`mapStores`), `process.client` → `import.meta.client`, `beforeDestroy` → `beforeUnmount`, `LocalizationPopup` via `defineAsyncComponent`. Thème : `$vuetify.theme.dark = …` (dans `beforeCreate`, `mounted` et `setTimeout`) → observateur de `themeStore.theme` qui appelle `$vuetify.theme.change()` ; le thème enregistré est appliqué après l'hydratation par le plugin de persistance (comme le PoC). Géolocalisation, ActionCable et mise à jour PWA **gardés** (le PoC les avait retirés).
- `mixins/ThemeColorMixin.js` et `channels/Channels.js` : `$store` → Pinia.
- **Page d'erreur** : `layouts/error.vue` → `error.vue` (racine), enveloppée dans `<nuxt-layout>` (en Nuxt 2, elle s'affichait dans le layout par défaut). Nuxt efface l'erreur à la navigation suivante.

**i18n (correctifs nécessaires, vus en mode dev seulement)** :
- En dev, **la locale `fr` entière était refusée** (« Detected HTML in … message ») : des messages contiennent du HTML affiché avec `v-html`. Ajout de `i18n.compilation.strictMessage: false` dans `nuxt.config.ts` (équivalent du `warnHtmlMessage: false` de Nuxt 2). Le build de production ne le signalait que comme une erreur non bloquante.
- `models.userApplication.ffmeMyCompet.status.BLACKLIST` (fr et en) : `competition@ffme.fr` → `competition{'@'}ffme.fr`. vue-i18n 11 lit `@` comme un lien vers un autre message, et la locale était refusée. Le texte affiché reste identique.

**Vérifications** :
- Build : OK, **plus aucun avertissement `NUXT_B4025`** (113 au lot 2.1).
- Serveur de production (4511) et de dev (4512), arrêtés ensuite : URL inconnue → 404 ; pages protégées (`/home`, `/crags/1/x/edit`, `/gyms/1/x/admins`) → 302 vers `/sign-in` (middleware `auth`) ; `/maintenance` → 302 vers `/` ; `robots.txt` → 200. Les autres pages répondent encore 500, cette fois à cause de `$vuetify.breakpoint.mobile` dans le template du layout (Vuetify 2 → `$vuetify.display`, lot 2.3). Le blocage `$store` du layout est levé.
- Lint : 222 erreurs, 56 avertissements (226 au lot 2.1) ; aucun sur les fichiers modifiés par ce lot, sauf `channels/Channels.js:26` (`data` inutilisé, déjà présent).

**Anomalies relevées (non corrigées)** :
- `definePageMeta` dans un `<script>` classique : les options sont bien lues au build (middlewares et routes orphelines fonctionnent), mais l'appel reste dans le code de la page. En **dev**, Nuxt affiche une fois par page chargée les avertissements `NUXT_E1007` et `NUXT_E1001`. En production, l'appel ne fait rien. Le passer dans un bloc `<script setup>` ferait disparaître l'avertissement, mais entrerait en conflit avec le `setup()` des concerns (lot 2.4) : à revoir après le lot 2.4.
- **Paramètres optionnels** : en Nuxt 2, un dossier ou fichier `_param` sans `index.vue` voisin donnait un paramètre optionnel (ex. `/climbers` affichait la page `_userName` sans utilisateur). En Nuxt 4, le paramètre est obligatoire : ces URL incomplètes répondent 404 (une quarantaine de cas : `/climbers`, `/crags/1`, `/areas/1`…). Comportement jugé plus juste, à confirmer.
- `channels/Cable.js` : l'observateur `'this.$auth.loggedIn'` ne se déclenche jamais (Vue observe un chemin à partir de l'instance, `this.` en trop) : la connexion ActionCable ne suit donc pas la connexion / déconnexion en cours de session. Existant en Nuxt 2.
- `AGENTS.md` cite encore `_id`, `_slug` : mise à jour au lot 2.7.

**Test navigateur** : les pages ne s'affichent pas encore (500 jusqu'au lot 2.3). Vérifiable : une URL inconnue donne une 404, `/home` sans être connecté·e redirige vers `/sign-in`, et `/robots.txt`.

### Lot 2.3 — Conversions Vue 3 par script — fait le 06/12/2026

**Script** `convert-vue3.mjs` (339 fichiers modifiés ; compilation des 945 `.vue` : 0 erreur) :

| Conversion | Nombre |
|---|---|
| `const X = () => import(…)` → `defineAsyncComponent(() => import(…))` | 130 |
| `beforeDestroy` → `beforeUnmount` | 39 (+ 2 layouts au lot 2.2) |
| option `model: { prop: 'modelValue', … }` supprimée (préparée au lot 1.2, inutile en Vue 3) | 71 |
| `$store` → stores Pinia : `dispatch('m/a', x)` → `mStore.a(x)`, `getters['m/g']` → `mStore.g`, `state.m.k` → `mStore.k` (y compris dans les clés de `watch`), avec `mapStores(…)` ajouté aux `computed` | 114 accès, 64 fichiers |
| `$tc(clé, n)` → `$t(clé, n)` ; `$tc(clé, n, valeurs)` → `$t(clé, valeurs, n)` (signature de vue-i18n 11) | 153 |
| `$vuetify.breakpoint.*` → `$vuetify.display.*` | 66 |
| `$vuetify.theme.dark` → `$vuetify.theme.current.dark` ; affectation → `$vuetify.theme.change('dark'/'light')` | 21 + 2 |
| `$vuetify.lang.current` → `$vuetify.locale.current` | 5 |
| classes `theme--dark` / `theme--light` (CSS et templates) → `v-theme--dark` / `v-theme--light` | 54 |
| `v-html` / `v-text` posé sur un composant → élément enfant (`<div>` pour les blocs : `v-sheet`, `v-alert`, `v-col`…, `<span>` sinon). En Vue 3, ce contenu ne serait pas rendu côté serveur | 37 + 1 à la main (`ColorInput`) |

À la main :
- `mixins/MyAscentStatusMixin.js` : lecture dynamique `$store.getters[nom]` → `ascentsPusherStore[nom]` (noms de clés d'état).
- Imports des stores : le script les avait insérés au milieu d'un `import { … }` sur plusieurs lignes dans 9 fichiers ; corrigé par un second script (`fix-imports.mjs`).

**Correction d'un bug existant (signalée)** : `pages/escalade-autour-de/[townName]/index.vue` (`getGeoJson`) appelait `new OblykApi(this.$axios, this.$store)` au lieu de `this.$auth`. En Nuxt 2, cela marchait par hasard (`$store.loggedIn` vaut `undefined`, donc pas de jeton) ; en Nuxt 4, `this.$store` n'existe plus et l'appel planterait. Remplacé par `this.$auth`.

**Vérifications** :
- Lint : **75 erreurs** (222 au lot 2.2), 56 avertissements ; le reste concerne les lots 2.5 (`.sync` des sélecteurs de date) et 2.7 (variables inutilisées, noms de composants…).
- Build : OK.
- **Rendu serveur : les pages s'affichent.** Sur les 97 routes sans paramètre : 59 → 200, 35 → 302 (pages protégées), 3 → 500 (`/articles`, `/escalade-en/france`, `/library`) ; la page falaise aussi → 500. Les 4 viennent de `$fetchState.pending` (concerns, lot 2.4). La page 404 s'affiche avec son titre.
- Mode dev : les pages principales (accueil, à propos, cartes, connexion, recherche, cotations, indoor, outdoor, communauté) répondent 200.
- Pas de collision de `data` entre mixins et composants qui dépendrait de la fusion profonde de Vue 2 (6 collisions, toutes des valeurs simples où le composant l'emporte, comme avant).

**Avertissements restants en dev** (sans effet sur le rendu ou attendus) :
- `Failed to resolve component: v-list-item-icon`, `v-list-item-content`, `v-subheader`, `v-simple-table`… : composants Vuetify 2 disparus, lot 2.5. **Leur contenu s'affiche, mais sans le style Vuetify.**
- `[intlify] Not found '…' key … Fall back to translate … with root locale` : composants qui ont leurs propres messages (`i18n: { messages }`) et utilisent aussi des clés globales. La traduction globale est bien utilisée ; c'est un avertissement de dev seulement (l'option `silentFallbackWarn` ne s'applique pas aux instances locales). À faire taire au lot 2.7.
- `Component <Anonymous> is missing template` et `Non-function value encountered for default slot` dans `AppDrawer` : ils viennent des deux `<client-only>` du menu, rendu côté serveur au travers de l'hydratation différée. Le menu est bien rendu côté serveur, et les zones `<client-only>` sont vides comme prévu. **À vérifier en navigateur** : ouverture du menu, profil et outils.

**Risques Vue 3 non détectables par script** (à garder en tête pendant les tests) :
- Un `watch` sur un tableau ne se déclenche plus quand on le modifie sur place (`push`, `splice`) sans `deep: true`.
- Les attributs `class` / `style` passés à un composant font maintenant partie de `$attrs` (aucune utilisation de `$attrs` dans le code).

**Test navigateur** : les pages sans paramètre devraient s'afficher, avec un style Vuetify incomplet (lot 2.5). Pages de ressources (falaise, salle…) : lot 2.4. À regarder en priorité :
- erreurs dans la console (hydratation surtout) ;
- bascule thème clair / sombre et changement de langue (menu > outils) ;
- menu latéral sur mobile ;
- connexion / déconnexion ;
- une page avec un compteur au pluriel (`$t` au lieu de `$tc`), par ex. la recherche de falaises.

### Lot 2.4 — Concerns `fetch()` → composables — fait le 06/12/2026

**Principe** (modèle validé au PoC, étape 0.c) : un composable générique, `composables/useApiResource.js`, remplace le hook `fetch()`. Il appelle `useAsyncData` avec `lazy: true` (navigation côté client sans attendre l'API, rendu serveur complet), et sa clé contient l'URL : deux composants qui chargent la même ressource partagent la donnée, et un changement de paramètre relance la requête. Il renvoie `crag`, `cragPending` (ex-`$fetchState.pending`), `cragError` et `refreshCrag` (ex-`$fetch()`). Le mixin du concern garde les `computed`, `head()` et les messages i18n.

**Concerns** (script `convert-concerns.mjs`) : les 24 concerns qui avaient un `fetch()` exportent maintenant `useXConcern()` (ex. `useCragConcern = () => useApiResource('crag', params => `/public/crags/${params.cragId}`)`). La donnée chargée est retirée de leur `data()` : c'est `setup()` qui la fournit. `CragSectorConcern` garde sa condition (pas de requête sans `cragSectorId`). Les 15 concerns sans `fetch()` ne changent pas. *Modifié le 13/12/2026 : clés renvoyées écrites en clair pour l'IDE, voir le journal.*

**Pages** :
- 105 pages qui utilisent un concern (script `convert-pages-fetch.mjs`) : `setup () { return useXConcern() }`, et `$fetchState.pending` → `xPending`. **Même requête qu'en Nuxt 2** : Nuxt 2 n'avait pas de règle de fusion pour `fetch`, donc sur une page à plusieurs concerns, seul le `fetch()` du dernier de `mixins` s'exécutait. Le script reproduit ce choix :
  - `admins/contests/[contestId]/edit.vue` (GymFetchConcern + ContestConcern) et `admins/spaces/[gymSpaceId]/edit-three-d.vue` (GymFetchConcern + GymSpaceConcern) : seul le second charge, comme avant (`gym` n'y est pas utilisé ; la salle vient de `contest.gym` / `gymSpace.gym`).
  - **Exception, bug existant corrigé (signalé)** : `crags/…/ascents/[ascentCragRouteId]/edit.vue` (CragRouteConcern + AscentCragRouteConcern). En Nuxt 2, seule la croix était chargée, `cragRoute` restait `null` et le template (`v-if="cragRoute && ascentCragRoute"`) n'affichait **jamais** le formulaire de modification d'une croix en falaise. Les deux ressources sont maintenant chargées.
- 12 pages avec leur propre `fetch()` (script `convert-own-fetch.mjs`) : `setup () { return useApiResource(…) }`. La valeur initiale de `data()` est gardée quand elle n'était pas `null` (option `initial`, ex. `[]` pour les listes, `{}` pour la ville et le département). Les deux pages à deux requêtes (`routes/new.vue` : falaise + secteur ; `routes/…/edit.vue` : voie + falaise) font maintenant leurs requêtes en parallèle (avant, l'une après l'autre).
- Les pages modifient toujours la donnée par `this.crag = …` (une ref renvoyée par `setup()` reste modifiable depuis l'Options API).

**Hydratation différée remise** (retirée au lot 2.1) : nouveau composant `components/ui/HydrateWhenVisible.js`. Il ne fait que rendre son contenu, sans élément en plus pour ne pas casser les `v-row` / `v-col`, et il est chargé avec `defineLazyHydrationComponent('visible', …)`. Il remplace `<lazy-hydrate when-visible>` aux mêmes endroits : 6 blocs sur la page falaise, 3 sur la page ville. Les templates de HEAD ont été repris tels quels, après vérification qu'ils ne différaient que par ces balises et par les conversions des lots précédents.

**Vérifications** :
- Compilation 945 `.vue` : 0 erreur. Lint : 75 erreurs (inchangé ; aucune dans les fichiers du lot). Build : OK.
- Rendu serveur avec l'API locale, en production (4511) et en dev (4512), serveurs arrêtés ensuite :
  - **les 4 pages en 500 au lot 2.3 répondent 200** (`/articles`, `/library`, `/escalade-en/france`, falaise) ;
  - parcours automatique des liens internes : 72 formes de routes différentes (falaise et ses onglets, secteur, voie, salle et ses onglets, topo et ses onglets, article, département, ville, réseau de salles, historiques…), **toutes en 200, aucune erreur serveur** ;
  - les titres des pages contiennent bien les données (ex. « Montiroche, escalade en Vosges », « Bloc Session 8 Ajaccio, salle d'escalade à Mezzavia »).

**Anomalies relevées (non corrigées)** :
- `pages/crags/[cragId]/[cragName]/routes/index.vue` : le titre utilise `this.crag?.regions` (au lieu de `region`) → « Les voies de Montiroche, site d'escalade en » sans région. Existant en Nuxt 2.
- `pages/escalade-autour-de/[townName]/index.vue` : `count: town.crag_count_around` alors que le nombre est dans `town.crags.crag_count_around` (le pluriel est choisi avec le bon champ, mais le `{count}` affiché est vide). Existant en Nuxt 2.
- `/library` : la liste des topos pèse 229 ko dans les données transmises au navigateur (avertissement Nuxt `NUXT_E8006`). C'était déjà le cas en Nuxt 2 (`window.__NUXT__`).
- En dev, `Component <Anonymous> is missing template` / `Non-function value … default slot` apparaissent pour chaque `<client-only>` rendu côté serveur à l'intérieur d'un composant à hydratation différée (`AppDrawer`, et maintenant `CragsTable` dans un bloc `HydrateWhenVisible` de la page ville). Le rendu est correct (le menu a été testé au lot 2.3) ; avertissement de dev seulement.
- `v-on with no argument expects an object value` (`GoToCragModal`) : activateurs Vuetify 2 (`v-on="on"`), lot 2.5.

**Test navigateur** : pages de ressources (falaise, secteur, voie, salle, topo, ville, département, articles, bibliothèque). À regarder :
- affichage direct (rendu serveur) **et** navigation côté client : squelette, puis contenu ;
- passage d'une falaise à une autre ;
- formulaires d'édition (`/edit`) : données pré-remplies ;
- modification d'une croix en falaise (corrigée, voir plus haut) ;
- page ville : blocs du bas (falaises, salles, topos) interactifs une fois visibles.

#### Correctifs après le test du lot 2.4 — 06/12/2026

Retour de l'utilisateur·ice : « beaucoup d'erreurs », dont `TypeError: can't convert undefined to object`. Reproduit avec un Chrome headless piloté par le protocole DevTools (script `cdp-check.mjs`, profil temporaire, aucune dépendance ajoutée) sur le serveur de dev de l'utilisateur·ice (4500, en lecture seule) : 72 pages (une par forme de route), exceptions et avertissements de la console relevés.

**Corrigé** :
1. **Layout cassé sur toutes les pages** (`Cannot convert undefined or null to object` dans le `beforeCreate` d'`actioncable-vue`). Bug d'`actioncable-vue` 3.1.2 : il détecte les canaux dans les options fusionnées (`$options.channels`) mais les lit sur la définition du composant seule (`$.type.channels`). Les canaux des layouts venaient du mixin `Channels`, donc ils valaient `undefined`. `layouts/default.vue` et `layouts/contest.vue` déclarent maintenant `channels: Channels.channels` directement. Les deux pages qui ont leurs propres canaux (classement de contest, studio de spray wall) ne sont pas concernées.
2. **Décalages d'hydratation** (couleur `text-primary` / `#31994e`, classe `page-header-sheet-no-environment`) : l'environnement (indoor / outdoor / communauté) n'était calculé que côté client (`created` sous `process.client`, déjà en Nuxt 2, où Vue 2 ignorait ces différences). Il ne dépend que de l'URL : `setEnvironnement()` est maintenant aussi appelé côté serveur ; le store Pinia transmet la valeur au client.
3. **`v-intersect`** (`Cannot read properties of undefined (reading 'isIntersecting')`, accueil et 15 autres composants) : Vuetify 4 appelle le gestionnaire avec `(isIntersecting, entries, observer)` au lieu de `(entries, observer, isIntersecting)`. Les 19 gestionnaires ont été convertis (`entries[0].isIntersecting` → `isIntersecting`). Vérifié avant : aucun n'est appelé ailleurs que par la directive. (Prévu au lot 2.5, avancé.)
4. **Cartes Leaflet jamais créées** (`Cannot read properties of null (reading 'fitBounds')`, pages département, ville, carte d'un topo) : le `<client-only>` racine de `LeafletMap.vue` est retiré, comme dans le PoC (étape 0.d, correction qui n'avait pas été reportée). En Vue 3, le hook `updated` qui créait la carte n'est pas appelé quand `<client-only>` affiche son contenu. Vérifié : les 14 composants et pages qui utilisent `<leaflet-map>` l'entourent déjà de `<client-only>`.

Après correction : plus d'exception sur l'accueil, la falaise, les cartes, la ville et le département, hormis les graphiques. Lint : 57 erreurs (les paramètres `observer` inutilisés ont disparu).

**Restant, rattaché aux lots suivants** :
- ~~**Graphiques**~~ (corrigé le 07/12/2026, voir « Correctifs après le test du lot 2.4 bis ») : les 3 enveloppes `components/charts/*.js` utilisent l'API de vue-chartjs 3, et les options des ~15 composants appelants sont au format Chart.js 2 (`legend`, `scales.yAxes[…]`…). Pages touchées : département, figures de falaise, approches (onglet carte d'une falaise), carnets de croix, statistiques. Lot 2.6.
- **Décalages d'hydratation sur des tableaux** (`/grades`, voie, topo) : `v-simple-table` (supprimé en Vuetify 4) et `<tr>` placé directement dans `<table>` sans `<tbody>` (le navigateur ajoute un `<tbody>`, donc le DOM diffère du rendu serveur). Lot 2.5.
- Composants Vuetify 2 non résolus (`v-list-item-icon`, `v-list-item-content`, `v-subheader`, `v-list-item-avatar`…), activateurs `v-on="on"` : lot 2.5.
- Avertissements `[intlify] Not found … Fall back to translate … with root locale` : bruit de dev (traduction correcte), lot 2.7.

### Lot 2.4 bis — Structure Nuxt 4 — fait le 07/12/2026

Décision du 07/12/2026 : suivre la structure conseillée par Nuxt 4 avant le lot 2.5. Fait sur un arbre propre, juste après le commit du lot 2.4 (`472fb983`), en **déplacements seuls** (`git mv`, 1 380 renommages), pour que git suive l'historique des fichiers.

**Déplacements**
- Vers `app/` : `pages`, `components`, `layouts`, `middleware`, `plugins`, `composables`, `assets`, `app.vue`, `error.vue` (dossiers Nuxt) et `concerns`, `mixins`, `services`, `channels`, `stores` (dossiers du projet). `app/router.options.js` y était déjà.
- `static/` → `public/` (dossier public par défaut de Nuxt 4).
- `lang/` → `i18n/locales/` (dossier par défaut de `@nuxtjs/i18n` 10, à côté de `i18n/i18n.config.ts`).
- Restent à la racine : `server/`, `modules/`, `nuxt.config.ts`, `pwa-icons.options.js`, et ce qui n'est pas du Nuxt (`config/` Capistrano, Docker, `Makefile`…).

**Modifications**
- `nuxt.config.ts` : `srcDir`, `dir` et `langDir` retirés (valeurs par défaut).
- Imports : **aucun changement**. Les alias `~/` et `@/` pointent maintenant vers `app/`, et aucun fichier de code n'importait `lang/`, `static/`, `modules/` ou `server/`.
- `jsconfig.json` : alias `~/` et `@/` → `./app/*` (pour l'éditeur).
- `AGENTS.md` : chemins du tableau de structure et des fichiers de traduction (réécriture complète au lot 2.7).
- `config/deploy.rb` : fichier partagé `static/.well-known/assetlinks.json` → `public/.well-known/assetlinks.json`. **Au premier déploiement de la branche, il faudra déplacer le fichier dans le dossier `shared/` des serveurs** (`shared/static/.well-known/` → `shared/public/.well-known/`), sinon Capistrano échoue sur un lien manquant.

**Vérifications**
- Lint : 57 erreurs, identique à avant le déplacement.
- Build : OK. Dev : démarre, pages témoins en 200.
- Production : 76 formes de routes parcourues en 200 (4 URL de départ inventées par le script, inexistantes dans `pages/`, en 404).
- Chrome headless (76 pages, production, port 4500) : seules les erreurs déjà connues restent (graphiques sur les pages département, tableaux sur `/grades`, voie et topo). Aucune nouvelle erreur.
- Remarque de test : sur un autre port (4600), l'API locale répond `Access-Control-Allow-Origin: *`, ce que le navigateur refuse pour une requête avec identifiants (« Network Error »). Les tests navigateur doivent donc se faire sur le port 4500.

**À tester dans le navigateur** : démarrage de `npm run dev`, navigation rapide (accueil, falaise, carte, salle), changement de langue (fichiers de traduction déplacés), favicon et images de `public/`.

#### Correctifs après le test du lot 2.4 bis — 07/12/2026

- **`/` en 500 une fois connecté·e** (« Cannot read properties of undefined (reading 'getOblykEnvironment') », `app/pages/index.vue`) : bug du **lot 2.3**, sans lien avec le déplacement. Le script a remplacé `this.$store.getters[…]` par `this.oblykEnvironmentStore` (computed `mapStores`) jusque dans `beforeCreate`. Or les computed n'existent pas encore à ce moment-là (`$store` était global en Nuxt 2). Le store est maintenant lu directement : `useOblykEnvironmentStore().getOblykEnvironment`. Aucun autre `beforeCreate` ou `data ()` du projet ne lit un store via `mapStores`. Le parcours Chrome headless se fait sans compte, d'où l'absence de ce bug dans les vérifications : **les tests navigateur doivent aussi être faits en étant connecté·e**.
- **Graphiques** (`this.renderChart is not a function`), avancé depuis le lot 2.6 à la demande de l'utilisateur·ice :
  - `app/components/charts/BarChart.js`, `LineChart.js`, `DoughnutChart.js` réécrits pour vue-chartjs 5 : ils rendent le composant `Bar` / `Line` / `Doughnut` avec les mêmes props (`data`, `options`) ; la mise à jour sur changement de `data` est faite par vue-chartjs (plus de `watch` + `renderChart`).
  - `app/components/charts/chartSetup.js` (nouveau) : enregistre les seuls éléments Chart.js 4 utilisés (contrôleurs barre, courbe, anneau ; échelles catégorie et linéaire ; légende, infobulle, remplissage). Le plugin `Colors` n'est pas enregistré, pour garder le gris par défaut de Chart.js 2 quand aucune couleur n'est fournie.
  - Options des 14 composants appelants converties au format Chart.js 4 : `legend` → `plugins.legend`, `tooltips` → `plugins.tooltip`, `scales.yAxes[0].ticks.beginAtZero` → `scales.y.beginAtZero`, `ticks.min` → `scales.y.min`, `xAxes[0]` → `scales.x`. Fonctions des infobulles : `(tooltipItem, data)` → `(context)` (`context.dataset.label`, `context.parsed.y` pour `yLabel` / `value`, `context.dataIndex` pour `index`, `context.raw` pour `value` en barres).
  - **Changements de valeurs par défaut de Chart.js 4**, compensés dans `LineChart.js` : les courbes étaient remplies sous la ligne et arrondies (`fill: true`, tension 0,4) ; c'est remis par défaut pour toutes les courbes, un jeu de données qui précise `fill` ou `tension` garde sa valeur.
  - **Anomalies du code existant (signalées)** :
    - `BestTimesTable.vue` : `tension: 0` sur le jeu de données est le nom Chart.js 3+ (Chart.js 2 attendait `lineTension`) : il était ignoré, la courbe était arrondie. Il est maintenant appliqué : **la courbe des temps devient en segments droits** (intention visible du code).
    - `BestTimesTable.vue` et `DivisionAndAttemptRoutesTable.vue` : `animations: false`, clé inconnue en Chart.js 2 (les animations restaient actives). Remplacé par `animation: false` pour respecter l'intention : **ces deux graphiques ne sont plus animés**. Commentaire laissé dans le code.
  - Vérifié : lint sans erreur sur les fichiers touchés, build OK ; dans Chrome headless (serveur de dev 4500), pages département sans erreur, graphique des cotations dessiné (capture conforme : couleurs par cotation, axe à 0, sans légende). En dev, la toute première page après l'ajout de `chart.js` peut lever « "linear" is not a registered scale » : réoptimisation des dépendances par Vite (deux copies de Chart.js le temps du rechargement), disparu au chargement suivant, sans effet en production.
  - Non vérifiés faute de compte ou de données : carnets de croix, statistiques de salle et de compétition, profil d'une approche (s'affiche à l'ouverture d'une approche ayant un tracé).
- **`/maps/crags` : « DataCloneError: Proxy object could not be cloned »** : `structuredClone` refuse les objets réactifs de Vue 3 (des Proxy ; Vue 2 modifiait les objets en place, sans Proxy). `LeafletMap.vue` (`createSunnyRockPart`, calcul de l'ombrage des barres rocheuses à partir de `this.additionalGeoJson`) et `ContestRankerParticipant.vue` (copie de la prop `participants`) copient maintenant l'objet d'origine : `structuredClone(toRaw(…))`. Les autres copies vers des API du navigateur (localforage, `localStorage`) portent sur des réponses d'API brutes ou des chaînes : non concernées. Vérifié dans Chrome headless (`/maps/crags` zoomé sur une falaise ayant une barre rocheuse : éléments dessinés, aucune erreur) ; classement de compétition non testé (compte requis).

### Lot 2.5 — Vuetify 4 — codé le 07/12/2026

Deux temps : correction automatique par `eslint-plugin-vuetify` 2.7.3 (configuration `recommended-v4`, lancée depuis une configuration ESLint temporaire, hors du dépôt), puis scripts ciblés (analyse du template avec `vue-eslint-parser`) et corrections à la main. 709 fichiers touchés. À la fin, le plugin ne signale plus rien, aucun attribut n'est en double, les 946 templates compilent (`@vue/compiler-sfc`).

**Correction automatique (plugin)**
- Props renommées : `text` / `outlined` / `depressed`… → `variant`, `small` / `large` / `x-small` → `size`, `left` / `right` → `start` / `end` (icônes) ou `location`, `dense` → `density`, `item-text` → `item-title`, etc. ; slots d'activateur `{ on, attrs }` → `{ props }`.
- Effets de bord corrigés ensuite : 202 boutons `text` + `outlined` avaient reçu deux `variant` (gardé : `outlined`, l'apparence Vuetify 2), 9 autres doublons à la main ; lignes laissées vides par le plugin supprimées.

**Corrections par script**
- Boutons icône : Vuetify 4 les rend en relief par défaut → `variant="text"` ajouté (247 boutons).
- `v-alert text` → `variant="tonal"` (58).
- Couleurs : classes `x--text` → `text-x`, `text--disabled` → `text-disabled` (198 fichiers) ; noms de couleur avec tiret (`red darken-2` → `red-darken-2`, 34) ; classes de fond → `bg-x` ; `active-class` → `selected-class="bg-primary"`.
- `v-img` : Vuetify 4 est en `contain` par défaut (Vuetify 2 : recadrage) → `cover` ajouté là où Vuetify 2 recadrait (137), `contain` retiré (81), un `:contain` dynamique inversé en `:cover`.
- `v-select` / `v-autocomplete` dont les éléments ont un champ `text` : `item-title="text"` (11), Vuetify 4 lisant `title` par défaut.
- Listes : `v-list-item-icon` / `v-list-item-avatar` → slots `#prepend` / `#append` (276 + 3), `v-list-item-content` → `div` (23, classes gardées) ; les 3 `v-list-group` du menu (`AppDrawerUser`, `AppDrawerTool`, `AppDrawerAbout`) refaits sur le modèle du PoC.
- `dark` : retiré sur les boutons, puces, badges colorés (Vuetify 4 choisit le contraste) ; `theme="dark"` ailleurs ; `v-img dark` → enveloppe `v-theme-provider`. 29 puces colorées reçoivent `variant="flat"` (Vuetify 4 : `tonal` par défaut).
- Divers : `offset-y`, `subheader`, `overlap`, `app`, `padless` retirés (sans équivalent ou devenus défaut) ; `exact-path` → `exact` ; `fab` → `icon` ; élévations au-dessus de 5 ramenées à 5 (maximum Vuetify 4) ; `v-subheader` → `v-list-subheader` ; `v-tabs-items` / `v-tab-item` → `v-tabs-window` / `v-tabs-window-item`.
- `app/assets/variables.scss` réécrit au format Vuetify 4 (`@use 'vuetify/settings' with (…)` : rayons, élévation des cartes, largeur max du conteneur), branché par `vuetify.moduleOptions.styles.configFile` dans `nuxt.config.ts`.

**Corrections à la main**
- Props dynamiques des boutons partagés : `CopyBtn`, `ShareBtn`, `LikeBtn`, `SubscribeBtn`, `SubmitForm`, `IndoorSubscriptionUpBtn`, `ClimbingStyleIcon`, `DownToCloseDialog`, `ConversationMessageItemList`, page des fiches d'ouverture.
- `v-snackbar` : slot `#action` → `#actions` (`layouts/default.vue`, page juge de compétition).
- Slots `#item` / `#selection` des sélecteurs (`{ item, props }`, donnée dans `item.raw`) : `IndoorClimbingStyleInput`, `GymRouteLevelInput`, `GymLabelFontInput`, `ColorInput`, `LeafletMap`, `GoToCragModal`.
- `v-data-table` : en-têtes `{ text, value }` → `{ title, key }` (192 lignes) ; `GymRouteTable` : `item-value="id"`, `return-object`, slots d'en-tête `{ column }` ; page juge : `@click:row` reçoit `(event, { item })`.
- `v-list-item-group` (supprimé) : recherche de falaises (`v-model:selected`, cases à cocher en `#prepend`), `ContestSubscribeForm`, `GetIndoorSubscriptionCard`, `SearchPlaceInput`.
- 23 cas isolés : `small-chips` → `chips`, `text-color` → style, `:success` → `color` / `base-color`, `nudge-bottom` → `offset`, `@change` des curseurs → `@end`, `overlay-opacity` → `opacity`, `link`, `position-y`, `full-width` retirés…
- Sélecteurs de date (`DatePickerInput`, `DateOfBirthInput`, `DatePickerMenuInput`) : Vuetify 4 travaille sur des objets `Date` (Vuetify 2 : chaînes `AAAA-MM-JJ`) → conversion à l'entrée et à la sortie, les composants gardent leur interface (chaînes) ; boutons dans le slot `#actions`. `LeafletMap` : date de la modale d'ensoleillement en `Date`.
- Curseur du filtre des topos (`guide-book-papers/find`) : `ticks` → `show-ticks` + objet `:ticks`.

**Anomalies du code existant (signalées, comportement modifié quand c'était nécessaire)**
- `DateOfBirthInput` : le bouton OK appelait `$refs.dialog.save(date)`, référence inexistante (la modale s'appelle `modal`) : erreur au clic, la date étant déjà prise à la sélection du jour (`@change="save"`). Le sélecteur s'ouvre maintenant sur l'année (`view-mode="year"`, à la place du `activePicker = 'YEAR'` de Vuetify 2) et le bouton cassé est retiré : la date est toujours prise au clic sur le jour.
- `DatePickerInput` : même bouton OK cassé (`$refs.dialog` inexistant) ; la date était envoyée au parent dès le clic sur un jour et « Annuler » ne l'annulait pas. **Elle n'est maintenant envoyée qu'au clic sur OK, « Annuler » restaure la valeur précédente** (commentaire dans le code).
- `bg-green-darken-5` (classe de fond d'une page de compétition) : cette nuance n'existe ni en Vuetify 2 ni en 4, la classe n'avait aucun effet ; laissée telle quelle.
- `GymSmallCard` portait à la fois `three-line` et `two-line` ; Vuetify 4 n'accepte qu'une prop `lines` : gardé `three-line` (`:lines="!small ? 'three' : undefined"`). Les autres petites cartes alternaient les deux props selon `small` : simple conversion en `lines`.
- `text-color` des puces (sans équivalent) remplacé par une couleur en style, ou retiré quand il répétait la couleur par défaut.

**Restes connus**
- Lint : 54 erreurs, 39 avertissements, tous antérieurs au lot (57 / 56 avant ; dont les `v-once` de `GymRouteTable`). Traités au lot 2.7.
- Non vérifiable par script, à regarder à l'œil : marges des listes (`#prepend` a un autre espacement que `v-list-item-icon`), classes de typographie (Vuetify 4 suit Material 3 : `text-h6`, `subtitle-1`, `caption`… changent de taille ou n'existent plus), panneaux dépliables, stepper, `v-file-input`, styles `::v-deep` et règles CSS qui visaient les classes internes de Vuetify 2.

**Parcours Chrome en dev — 07/12/2026** (sans compte, serveur de dev 4500, 303 routes dont une par fichier de page avec des identifiants factices, 3,5 s par page ; scripts dans le dossier temporaire de la session, à refaire si besoin : `puppeteer-core` + `/usr/bin/google-chrome`). Le premier passage ne retenait que les erreurs (le type `warn` de Chrome n'était pas filtré) ; refait avec les avertissements.

*Sans lien avec les lots (identifiants factices, pas de compte) — ignoré* : 404 / 401 de l'API, `Cannot read properties of null` sur les pages d'édition de voies, d'espaces, d'impression, spray wall, `/comments/1`, `/videos/1`, `/versions/…/changes`, 500 serveur sur `/escalade-autour-de/<ville inexistante>`, `/escalade-en/france/1/…`, `/gym-chains/1` (ressource inexistante : même défaut qu'en Nuxt 2, anomalie « falaise inexistante » du lot 2.4), avertissement NUXT « page enfant sans `<NuxtPage>` » des contests (le `<nuxt-page>` est dans un `v-else` qui n'apparaît qu'une fois la compétition chargée).

*Bruit de développement, sans effet en production* :
- `definePageMeta is a compiler macro… cannot be called at runtime` (NUXT_E1007) sur toutes les pages (217 fichiers) : la macro appelée dans un `<script>` classique est extraite par Nuxt au build (`middleware`, `layout`, `orphanRoute` fonctionnent) mais son appel runtime avertit en dev. Le déplacer dans un `<script setup>` n'est **pas** possible ici : le `setup()` des pages (concerns) serait écrasé par le `<script setup>`. À laisser.
- vue-i18n : mode legacy déprécié (toutes les pages), clés `actions.signIn` / `signUp` / `editName` « Not found in 'fr' locale messages » puis repli sur la locale racine (bloc `i18n: {}` de composant, déjà relevé phase 0).
- Chrome : `/images/oblyk-og-image.jpg` et `user-default-banner.jpg` préchargés mais non utilisés (balise `preload` du `head()` des concerns, comme en Nuxt 2).
- Vue : « Avoid app logic that relies on enumerating keys on a component instance » (dev seulement, Vuetify / mixins).

***Restes du lot 2.5 à corriger (relevés par le parcours)***
1. **Composants Vuetify 2 non convertis** : `v-stepper-step` (10), `v-stepper-content` (10), `v-stepper-items` (3) dans 13 usages (ex. `/sign-up` : le formulaire d'inscription ne s'affiche pas correctement), `v-slide-item` (1 : `GymRoutePictureForm`), `v-list-item-action` (39, devrait devenir le slot `#append`). C'est l'item « stepper / v-slide-group » déjà listé dans « Restes connus », pas fait.
2. **`<v-skeleton-loader type="list">`** (3 : `grs/[gymId]/index.vue`, `UserApplicationUserList.vue`, `edit-three-d.vue`) : type inconnu en Vuetify 4 (avertissement) ; à remplacer par `list-item` ou un type voulu.
3. **Écart d'hydratation de `GymSpaceSelector`** (« Server rendered element contains fewer / more child nodes than client vdom ») sur `/gyms/1/<salle>/spaces` et la page spray wall, reproduit avec une vraie salle (id 1, M-Roc Villeurbanne) : le sélecteur est rendu différemment côté serveur et client (probablement dépendant de `$vuetify.display` ou de l'état du client). À investiguer.

Non vu par ce parcours (compte requis) : toutes les pages de carnets, admin salle, compétitions côté participant·e.

***Corrections du parcours — 07/12/2026***
1. **Composants Vuetify 2** :
   - 3 steppers (`SignUpForm`, `ContestSubscribeForm`, `GetIndoorSubscriptionCard`) → `v-stepper` + `v-stepper-item` (titre dans le slot `#title`, `:value`) + `v-stepper-window` / `v-stepper-window-item`, `hide-actions`. Les étapes cliquables du formulaire de compétition (`@click`) deviennent `:editable="étape courante > n"` (même règle : étapes passées seulement). Règle CSS du thème sombre (`.v-stepper__step--active`) portée sur `.v-stepper-item--selected .v-stepper-item__avatar`. Contrôlé par capture : `/sign-up` affiche les 3 étapes et le formulaire.
   - `v-slide-item` → `v-slide-group-item` (slot `{ isSelected, toggle }`), `GymRoutePictureForm` (l'index sélectionné sert toujours à `lastGymRoutes[…]`).
   - `v-list-item-action` (32 usages dans 25 fichiers) : placés dans le slot `#append` du `v-list-item` (le composant existe encore en Vuetify 4 mais ne se place pas seul). `v-list-item-action-text` (inexistant) → `<span class="text-caption text-disabled">` (`ConversationItemList`).
   - **Erreur du lot 2.5 trouvée en route** : des avatars de liste (à gauche en Vuetify 2) avaient été placés en `#append` (à droite) dans `GymRouteListItem` (fusionné avec la case de sélection en un seul `#prepend`), `AscentGymRouteLine` et `SprayWallRouteItem` : remis en `#prepend`. Un contrôle par script ne trouve plus de `#append` placé avant le titre.
   - Un remplacement automatique a cassé `GoToCragModal.vue` (`v-list-item-action` imbriqués) : refait à la main, lint puis build vérifiés.
2. **`v-skeleton-loader type="list"`** (3 fichiers) → `list-item-two-line` ×3 (Vuetify 2 n'avait pas non plus de type `list` : le rendu était vide ; les squelettes affichent maintenant 3 lignes).
3. **Écart d'hydratation de `GymSpaceSelector`** : le squelette Vuetify (un `div`) était dans un `<p>` ; le navigateur ferme un `<p>` avant un `div`, donc le DOM du serveur ne correspondait pas au rendu du client. `<p>` → `<div>` (mêmes classes). Aucun écart d'hydratation ensuite sur les pages de salle.

**Vérifié** : lint 0 erreur (2 avertissements), build OK ; parcours Chrome refait (301 routes) : plus aucun « Failed to resolve component », « Unknown skeleton type » ni écart d'hydratation ; restent seulement les erreurs des identifiants factices (données nulles).

***Correctif signalé en test — 07/12/2026*** : `overlay.$el.querySelector is not a function` à l'ouverture d'une voie de spray wall (`/gyms/3/…/spray-walls/1?spray_wall_route=6`). `DownToCloseDialog.vue` (10 usages) cherchait `.v-overlay__content` via `$el` du `v-overlay` ; en Vuetify 3+/4 le contenu est téléporté et `$el` n'est qu'un nœud de commentaire. Remplacé par `overlay.contentEl` (exposé par `VOverlay`). Non vu par le parcours sans compte : il n'ouvrait aucune boîte de dialogue. Reproduit et vérifié dans Chrome (plus d'erreur, la fenêtre s'ouvre et glisse). **Leçon : le parcours n'ouvre aucune interaction (boîtes de dialogue, menus, clics) ; il ne remplace pas les tests dans le navigateur.** Contrôle des autres `$el` (22 usages) : racines de composants Vuetify, `div` ou `v-sheet`, sans fragment : sans problème. Trouvé en route : `$vuetify.application.top` (API Vuetify 2, absente en 4) dans la page spray wall (défilement vers la liste sur mobile) → hauteur de `.v-app-bar` lue dans le DOM. **Anomalie du code existant, non corrigée** : `pages/ascents/outdoor/new.vue:368` fait `this.$refs.cragRouteList.$el.scrollIntoView` alors que `cragRouteList` est un `div` (pas de `$el`, déjà le cas en Nuxt 2) : le défilement après chargement de la falaise par l'URL échoue (erreur dans un `setTimeout`) ; correction simple : retirer `.$el`.

***Correctif signalé en test — 07/12/2026 (3D)*** : `proxy must report the same value for the non-writable, non-configurable property 'modelViewMatrix'` sur `/gyms/3/…/spaces/128/pan`. Vue 3 rend réactif (Proxy) tout objet rangé dans `data()`, ce que Three.js ne supporte pas (Vue 2 modifiait les objets en place). Les objets Three.js sont maintenant déclarés non réactifs avec `markRaw` à l'affectation : caméra, scène, rendu, contrôles, raycaster, pointeur, modèles chargés, marqueurs, boîtes et segments de secteurs (`GymThreeD`, `GymThreeDEditor`, `GymAssetThreeD`, `GymSpaceThreeD`, `GymSpaceThreeDEditor`, `GymSpaceThreeDPicture`, 57 affectations ou ajouts aux listes `spaces`, `assets`, `interactiveElements`, `constructionPoints`, `sectorBoundingBoxes`, `sectorLineSegments`, `interPoints`). Les clés de `data()` restent réactives (le gabarit se met à jour quand la liste change), seuls les objets Three.js sont exclus. Vérifié dans Chrome : la 3D de l'espace s'affiche sans erreur. Avertissement vu au passage, sans effet : localforage « 92066 used as a key, but it is not a string » (les identifiants de voies sont des nombres ; la bibliothèque les convertit, même comportement qu'avec `@nuxtjs/localforage`). **Non testé** : les éditeurs 3D (admin salle, compte requis) ; un `watch` ou un affichage qui dépendait de la réactivité interne d'un objet Three.js (ex. `orbitControls.enabled` affiché en mode debug de l'éditeur d'espace) ne se met plus à jour tout seul.

***Revue des styles Vuetify 2 — 07/12/2026*** (point « non vérifiable par script » du lot 2.5, partie CSS et typographie) :
- **Classes de typographie** : Vuetify 4 suit Material 3, les classes `headline`, `subtitle-1`, `subtitle-2`, `caption`, `body-2` n'existent plus (le CSS de Vuetify 4 ne définit que `text-display-*`, `text-headline-*`, `text-title-*`, `text-body-*`, `text-label-*`). 53 usages dans 36 fichiers remplacés : `headline` → `text-headline-small` (1,5 rem), `subtitle-1` → `text-body-large` (1 rem), `subtitle-2` → `text-title-small` (0,875 rem, gras moyen), `caption` et `text-caption` → `text-body-small` (0,75 rem), `body-2` → `text-body-medium`. Les tailles sont les plus proches, les interlignes changent légèrement ; une erreur à moi corrigée au passage (`text-caption` introduit dans `ConversationItemList`).
- **`main.scss`** : 7 sélecteurs `.theme--dark` / `.theme--light` **oubliés au lot 2.3** (fichier déplacé, hors du script) → `.v-theme--*` : les styles globaux du thème sombre et clair (cartes, en-têtes de page, onglets, badges…) ne s'appliquaient pas. `.v-main__wrap` → `.v-main` (fond gris du thème clair, vérifié : `rgb(240, 240, 245)`), `.v-tabs-bar` → `.v-tabs`, `.v-tabs-slider` → `.v-tab__slider`, `.v-list-item__subtitle` → `.v-list-item-subtitle`, `.v-data-table__wrapper` → `.v-table__wrapper`, `.v-badge__badge.primary` → `.bg-primary`, ligne sélectionnée d'un tableau → `tr[data-selected]`, `.v-btn--active:before` → `.v-btn__overlay`, `.v-input__slot::before` → `.v-field__outline`. **Supprimé** (géométrie des champs de Vuetify 2, sans équivalent, Vuetify 4 gère l'espacement) : 4 règles `.v-input__prepend-inner` / `append-inner`, `.v-select--chips`, `.v-text-field--full-width` / `--enclosed`.
- **Composants** : `AppDrawer` (`.v-list-item__icon .v-icon__svg` → `.v-list-item__prepend .v-icon__svg`, `.v-list-item__title` → `.v-list-item-title`, `.v-subheader` → `.v-list-subheader`, pseudo-élément `:before` des éléments actifs retiré), `AppBar` (`.v-app-bar-nav-icon`), `GlobalSearchDialog` et `LeafletMap` (`.v-input__slot` → `.v-field`, icône d'ajout dans `.v-input__append`), `DailyAscentsPart` (`.v-img`), `print-results` (`.v-main`). Plus aucun sélecteur Vuetify 2 connu (`__slot`, `list-item__icon`, `application--is-ltr`, `text-field--*`, `main__wrap`…) dans `app/`.
- **À regarder à l'œil** (pas de référence Nuxt 2 pour comparer) : barre de recherche globale (bordure, icône), champs de recherche de la carte, couleur de l'icône du menu pour l'élément actif (vert / violet / bleu selon l'environnement), thème sombre sur quelques pages, tailles des titres.

***Correctif signalé en test — 07/12/2026 (environnement en retard)*** : à la navigation, les couleurs d'environnement (bandeau de page, logo, bordure de la recherche, menu) avaient une page de retard (ex. `/find/crags` vert, puis `/find/climbers` encore vert). `layouts/default.vue` calculait l'environnement avec `this.$route` et un observateur sur `$route` ; dans un layout Nuxt 4, `$route` garde l'ancienne page pendant la transition. Remplacé par `$router.currentRoute.value.path` (calcul et observateur). Vérifié dans Chrome en navigation côté client (outdoor → community → indoor → outdoor : le bandeau et le menu prennent tout de suite la bonne classe). À surveiller : d'autres usages de `$route` dans des layouts ou composants de layout (aucun autre trouvé dans `app/layouts` et `app/components/layouts`).

***Correctif signalé en test — 07/12/2026 (police)*** : le texte s'affichait en `sans-serif` du navigateur. Les fichiers Roboto se chargeaient bien (`@font-face` de `main.scss`, réponses 200), mais Vuetify 2 posait `font-family: Roboto` sur `.v-application` et Vuetify 4 ne le fait plus (seuls les titres et les classes `text-*` utilisent la police). Ajout dans `main.scss` : `body { font-family: var(--v-font-body, 'Roboto', sans-serif) }`. Vérifié dans Chrome : `.v-application`, `p`, boutons, cartes, champs en Roboto. Les graisses 400 et 500 se chargent ; les italiques se chargent à la demande.

***Correctif signalé en test — 07/12/2026 (menu latéral)*** : le menu de gauche (`v-navigation-drawer`) commençait sous la barre du haut. En Vuetify 3+/4 l'ordre de déclaration des éléments de mise en page décide du placement : `:order="-1"` sur le `v-navigation-drawer` de `layouts/default.vue` le place avant la barre du haut, il va maintenant jusqu'en haut de la page et la barre du haut commence à sa droite. Vérifié par capture (ordinateur). Non vérifié : le menu en mobile (pas de barre du haut), le layout `contest`.

***Correctif signalé en test — 07/12/2026 (taille du texte)*** : les paragraphes faisaient 18,67 px au lieu de 16 px. Cause : `pages/gyms/.../label-templates/[gymLabelTemplateId]/print.vue` déclarait `body { font-size: 14pt; font-family: sans-serif }` dans un `<style>` non scopé ; en développement, Vite injecte les styles de toutes les pages visitées ou connues du serveur, donc la règle s'appliquait partout (en production elle n'est que dans le fichier CSS de cette page, mais elle restait appliquée après une navigation côté client vers elle, comme en Nuxt 2). Règle déplacée sur `.labels-document` (la racine du document à imprimer, même rendu). Vérifié dans Chrome : `p` à 16 px. Contrôle par script des autres `<style>` non scopés : seul `layouts/print.vue` pose encore une règle `body` (`print-color-adjust`, fond blanc), laissée telle quelle (le thème sombre pose son fond en style direct sur `body`).

***Correctif signalé en test — 07/12/2026 (marges des paragraphes)*** : trop d'espace dans l'en-tête du menu (« Oblyk / Climbing Community »). Cause : Vuetify 2 remettait à zéro les marges et espacements de tous les éléments (`* { margin: 0; padding: 0 }`), avec `p { margin-bottom: 16px }`, `ul, ol { padding-left: 24px }` et `small { font-size: 80% }` ; Vuetify 4 laisse les valeurs du navigateur (un `p` avait 1 em de marge en haut et en bas, `h1`–`h6` 0,67 em…). Règles reprises de la copie de Vuetify 2.7.2 trouvée dans `~/www/oblyk-app-nuxt-3/node_modules` dans `main.scss`, limitées aux blocs de texte (`h1`–`h6`, `p`, `ul`, `ol`, `dl`, `dd`, `blockquote`, `figure`) : un reset sur `*` écraserait les espacements des composants Vuetify 4 (le CSS non placé dans une couche l'emporte sur celui de Vuetify). Mesuré : en-tête du menu de 82 px à 64 px, `p` sans marge haute. **Effet à surveiller sur toutes les pages** : espacements verticaux des titres, paragraphes et listes (les `mt-*` / `mb-*` des pages sont calés sur le reset de Vuetify 2). Éléments du reset de Vuetify 2 non repris : `* { padding: 0 }` global, `html { overflow-y: scroll }`, `.v-application a`.

***Correctif signalé en test — 07/12/2026 (lignes de voies)*** : sur `/crags/107/…/routes`, l'avatar de la voie (`crag-route-avatar`, pastille de cotation) était au-dessus du titre au lieu d'être à sa gauche. En Vuetify 2 un `v-list-item` est un flex : les enfants directs se mettaient côte à côte ; en Vuetify 4 le contenu par défaut est empilé et seuls les slots `#prepend` / `#append` se placent sur les côtés. Avatar placé dans `<template #prepend>` dans `CragRouteListItem`, `CragRouteSmallLine`, `CragRouteSmallCard`. Contrôle par script de tous les `v-list-item` de `app/` (enfants directs autres que titres, sous-titres, `div`, `template`) : aucun autre cas. Vérifié par capture.

***Correctifs signalés en test — 07/12/2026 (boutons outlined, texte sur photos)***
- **Boutons `outlined`** : en Vuetify 2, `outlined` + `text` sans couleur donnait une bordure fine et discrète (`.theme--light.v-btn--outlined.v-btn--text { border-color: rgba(0, 0, 0, 0.12) }`, 0,12 blanc en sombre) ; Vuetify 4 trace la bordure avec la couleur du texte (noire, couleur primaire). Comptage dans les sources Nuxt 2 : 148 boutons `outlined text` sans couleur, 56 avec couleur, 23 `outlined` avec couleur, 7 `outlined` seul. Règle ajoutée dans `main.scss` : tout `v-btn--variant-outlined` sans classe `text-*` (donc sans `color`) reprend la bordure `rgba(0,0,0,0.12)` / `rgba(255,255,255,0.12)` selon le thème. Les boutons colorés gardent leur bordure colorée. Écart accepté : les 7 `outlined` seuls sans couleur (bordure pleine en Vuetify 2) ont aussi la bordure discrète. Vérifié : bordure mesurée à `rgba(0, 0, 0, 0.12)`.
- **Texte sur photos (erreur du lot 2.5)** : `v-img dark` avait été remplacé par `<v-theme-provider theme="dark">`, qui ne rend **aucun élément** sans `with-background` : il ne fait que fournir le thème aux composants Vuetify descendants, le texte ordinaire restait noir (titre de falaise noir sur la photo). Vuetify 2 posait `.theme--dark.v-image { color: #fff }`. Classe `text-white` ajoutée sur les 28 `v-img` qui contiennent un `v-theme-provider` (21 fichiers : falaise, secteur, voie, salle, chaîne de salles, article, accueils outdoor / indoor / community…). Vérifié par capture sur une falaise.

***Parcours Chrome connecté·e — 07/12/2026*** (compte de test, identifiants hors dépôt ; 107 pages sans paramètre d'URL ; scripts dans le dossier temporaire de la session) : connexion OK (`/sign-in` → `/home`). 2 avertissements Vue sur 4 pages, tous deux **déjà présents en Nuxt 2** (anomalies du code existant, corrigées sans changer le comportement) :
- `home/ascents/outdoor/index.vue` : `deep: true` et `immediate: true` écrits comme des clés de `watch` à côté de `filters ()` au lieu d'options (Vue 3 : « Invalid watch option »). Ils n'avaient aucun effet en Vue 2 non plus (`mounted` appelle déjà `getStats`) : lignes retirées. Si l'intention était un observateur profond sur `filters`, il faudrait `filters: { handler, deep: true }` (non fait : le comportement actuel est conservé).
- `home/media.vue` : prop `user` requise jamais transmise (la page est une route, l'utilisateur vient du concern) : prop retirée.
- `GymRouteTagAndHoldV2.vue` (trouvé au parcours interactif d'une voie de salle, `/gyms/3/.../spaces/128/pan`) : `holdColors` lisait `this.fullColors`, propriété inexistante dans ce composant (elle n'existe que dans la V1). Vue 3 avertit ; la valeur valait toujours `undefined`, donc le paramètre `fluid` prenait sa valeur par défaut `true` : remplacé par `true`, comportement inchangé.

***Parcours Chrome connecté·e en administrateur·ice de salle — 07/12/2026*** (salle 663 Climb Up Istres, compte de test ajouté à l'équipe ; 31 pages d'administration sans identifiant dans l'URL) : 28 pages sans erreur ni avertissement ; 3 pages avec des erreurs d'hydratation, corrigées :
- `admins/comments` et `admins/videos` : `v-once` sur `<comment-card>` / `<video-card>` dans un `v-for` rempli côté client. En Vue 3 il provoquait 54 puis 894 avertissements « Hydration mismatch » et des erreurs `insertBefore of null` (y compris en navigation côté client). `v-once` retiré sur ces deux pages (aucun effet visible : les éléments ne sont jamais modifiés). Reste un `v-once` sur un `v-chip` statique de `VideoCard.vue`, sans avertissement.
- `admins/administrators/new` : `<v-chip>` dans un `<p>` (`gymAdministratorForm.vue`). Vuetify 4 rend le contenu du chip dans une `<div>` ; le navigateur ferme le `<p>` à la lecture du HTML serveur et le DOM diffère du rendu client. `<p>` remplacé par `<div>`. **Même défaut cherché dans tout le code** : 28 fichiers avaient un `<p>` contenant un `v-chip`, `v-avatar`, `v-img`, `v-card`, `v-sheet`, `v-row`… (HTML invalide, source possible d'écarts d'hydratation) ; ces `<p>` sont devenus des `<div>`. Cinq d'entre eux n'avaient aucune classe de marge : `mb-4` ajouté pour garder les 16 px du `<p>` (`ContestCategoryForm`, `ContestSubscribeForm`, `PartnerModal`, `glossary`, `sign-in`). Mon premier script avait cassé les balises (`<p … />` auto-fermants) : réparé, lint à 0 erreur. **À regarder à l'œil** : ces 28 pages/composants, les espacements verticaux.
- Message Chrome « Unrecognized feature: 'web-share' » sur `admins/videos` : vient de l'iframe vidéo externe, ignoré.
**Pages avec identifiants dans l'URL** (salle 663 : fiche équipe, concours 220 et 300 et leurs 9 sous-pages, étiquettes 218 et 262, fiche d'ouverture 168, 4 espaces, modification d'une voie ; 31 pages) : 6 problèmes, tous corrigés sauf deux causes hors du front :
- **Slots `#chip`, `#selection` et `#item` des `v-select`** : Vuetify 4 passe directement l'objet de la liste (`item`) et non plus l'élément interne (`item.raw`). `item.raw.value` plantait (`Cannot read properties of undefined (reading 'value')`) à l'affichage des couleurs de la voie. `item.raw` → `item` dans `ColorInput`, `IndoorClimbingStyleInput`, `GymRouteLevelInput`, `GymLabelFontInput`, `LeafletMap`, `GoToCragModal` (le slot `internalItem` donne l'ancien objet si besoin). Aucun autre `item.raw` dans `app/`.
- **`GymLabelTemplateConcern`** : appel API dans `created`, donc aussi au rendu serveur, qui peut recevoir la réponse avant la fin du rendu → spinner côté client, contenu côté serveur (hydratation). Passé dans `mounted`. **À savoir** : 43 autres `created ()` existent dans `app/` ; ceux qui lancent un appel API sans `await` peuvent avoir le même défaut (non vérifié).
- **`ContestParticipantsStatistics`** : un concours sans participant·e renvoie `by_ages: false` (et `participation: null`) ; `by_ages.ages.map` plantait. Gardes `?.` / `?? []` ajoutées (même défaut en Nuxt 2).
- **`Sparkbar`** : toutes les valeurs à 0 → `0 / 0 = NaN` dans les attributs `<rect>` (erreur console). Hauteur 0 dans ce cas (même défaut en Nuxt 2).
- **Hors front (non corrigé)** : `…/label-templates/218/print` et `262/print` répondent 500 car l'API locale cherche un fichier ActiveStorage absent de `oblyk-api/storage/` (`FileNotFoundError`, base copiée sans ses fichiers). À retester avec les fichiers présents.
- **Fils d'Ariane vides sur toutes les pages (trouvé en regardant une capture, oublié jusqu'ici)** : Vuetify 4 lit `title` et `disabled` dans les éléments de `v-breadcrumbs`, pas `text` ni `disable` (le texte restait vide, seuls les `/` s'affichaient). Converti dans le `computed breadcrumbs ()` de 39 fichiers (`text:` → `title:`, `disable:` → `disabled:`). Plus le remplissage de 18 px en haut et en bas de Vuetify 2, ajouté à `.v-breadcrumbs` dans `main.scss` (le formulaire passait sous le fil d'Ariane). Les pages qui posent `px-0 pt-0` restent prioritaires.
- **Ouvreur·ses et spray walls de la salle 663** : listes vides (aucun·e ouvreur·se, aucun spray wall en base pour cette salle) ; formulaires de création (ouvreur·se, spray wall, membre, groupe d'espaces, objet 3D) remplis et menus ouverts sans erreur. **Non testables avec ce compte** : modification d'un·e ouvreur·se, éditeur et studio de spray wall (rien à ouvrir ; le spray wall 1 de la salle 3 demande d'être administrateur·ice de la salle 3).
- **Panneau d'erreurs Nuxt** : il affiche encore l'erreur `GlobalSearch` du fichier supprimé ; état gardé par le serveur de dev, disparaît au redémarrage de `nuxt dev`.
- **Connu, ignoré** : « 8xxxx used as a key, but it is not a string » (localforage) sur les pages d'espace.
**Pages avec identifiants (salle, falaise, compétition…), formulaires et fenêtres non parcourus** : à tester à la main ou avec des identifiants réels de l'API locale.

**État au 07/12/2026 (travail arrêté ici, rien n'est commité)**
- Fait : code du lot ; build OK ; lint 54 erreurs / 39 avertissements (tous antérieurs) ; production : 76 formes de routes en 200, aucun message dans les journaux du serveur ; Chrome headless en production (76 pages, sans compte) : **aucune erreur ni avertissement** (script vérifié sur une page de test qui en produit). Les erreurs connues des pages département, `/grades`, voie et topo ont disparu.
- Parcours Chrome headless en dev (avertissements Vue : composants Vuetify 2 non résolus, props inconnues) : terminé mais **résultat pas encore analysé**. Fichier temporaire, perdu en cas de nettoyage : il suffira de relancer le parcours (serveur de dev sur le port 4500, 9 s par page, environ 12 min).
- Sauvegarde de `app/` d'avant le lot 2.5 : perdue (dossier temporaire vidé) ; la référence est le commit précédent.
- Reste à faire :
  1. ~~analyser le parcours en dev et corriger ce qu'il remonte~~ : parcours refait et analysé le 07/12/2026, voir « Parcours Chrome en dev » ci-dessous ; 3 points corrigés le 07/12/2026 (voir « Corrections du parcours ») ;
  2. tests dans le navigateur par l'utilisateur·ice, **connecté·e** (pages avec compte : carnets, admin salle, compétitions) ;
  3. revue visuelle des points « non vérifiables par script » ci-dessus ;
  4. compte rendu final du lot.

### Lot 2.6 — Bibliothèques tierces — codé le 07/12/2026

Les dépendances étaient déjà installées au lot 2.1 ; ce lot branche chacune. Graphiques : voir « Correctifs après le test du lot 2.4 bis ». ActionCable : plugin `06.actioncable.client.js` (lot 2.1), canaux des layouts corrigés au lot 2.4. Robots : route Nitro du lot 2.1.

- **localforage** : `app/plugins/07.localforage.client.js`, instance `OblykDatabase` / `gymRoutes`, même interface `this.$localforage.gymRoutes` (10 fichiers inchangés). Plugin client seulement : tous les usages sont dans des méthodes ou `beforeUnmount`.
- **Matomo** : `app/plugins/08.matomo.client.js` (remplace `nuxt-matomo`) : charge `matomo.js`, une page vue par `page:finish` (chargement initial et navigations). Variables `VUE_APP_MATOMO_URL` / `VUE_APP_MATOMO_SITE_ID` ajoutées à `AppEnv` et à `vite.define`. Sans l'une des deux, rien n'est chargé. `MatomoConsent.vue` (cookie `matomo_ignore`) inchangé.
- **PWA** (`@vite-pwa/nuxt`, remplace `@nuxtjs/pwa`) : manifeste repris de Nuxt 2 (`pwa-icons.options.js` gardé à la racine), service worker Workbox généré au build (`/sw.js`), mêmes stratégies qu'avant (`/_nuxt/` en cache d'abord, pages par le réseau d'abord), pas de précache complet. `<NuxtPwaManifest />` dans `app/app.vue`. **Mise à jour « sur demande »** : le message « nouvelle version » du layout par défaut s'appuie sur `$pwa.needRefresh`, le bouton appelle `$pwa.updateServiceWorker(true)` (en Nuxt 2 : `skipWaiting` automatique puis rechargement manuel).
- **Sentry** (`@sentry/nuxt`, remplace `@nuxtjs/sentry`) : `sentry.client.config.ts` (variables `VUE_APP_SENTRY_*` via `AppEnv`, `enabled` faux si `VUE_APP_SENTRY_DISABLED=true` ou sans DSN) et `sentry.server.config.ts` (lit `process.env`, côté Node). **Côté serveur, inactif tant que le serveur n'est pas lancé avec `--import`** : à traiter au lot 2.7 (déploiement). Téléversement des cartes de sources non configuré (pas de jeton d'authentification : avertissement au build, sans effet).
- **vue-cropper** (1.1.4, `GymRouteThumbnailForm`) : l'API utilisée (`getImgAxis`, `getCropAxis`, `cropW/H`, `getCropBlob`) existe toujours ; ajout de `import 'vue-cropper/dist/index.css'` (la version 1.x n'injecte plus ses styles).
- **QR code** (`@chenfengyuan/vue-qrcode` 2) : `QrCodeBtn.vue` inchangé (props `value` / `options` identiques).

**Anomalies / points à savoir**
- `public/sw.js` (service worker de Nuxt 2, ignoré par git, périmé) traîne dans le dossier : le build en génère un nouveau dans `.output/public/`. À supprimer à la main (fichier généré, non supprimé sans accord).
- Le service worker de Nuxt 2 et celui-ci partagent l'URL `/sw.js` : les navigateurs ayant l'ancien le remplaceront à la prochaine visite. Les caches Workbox de Nuxt 2 (`oblyk-prod-*`) sont nettoyés par `cleanupOutdatedCaches` seulement s'ils portent un nom Workbox standard : à vérifier en production.
- Lint : `plugins/03.auth.js:68` (bloc vide, déjà relevé au lot 2.1) ; 2 avertissements `eslint-disable` inutiles dans `01.event-bus.js`. Au lot 2.7.

**Vérifié** : build OK ; serveur de production : `/`, `/crags/1/test`, `/sw.js`, `/manifest.webmanifest`, `/robots.txt` en 200, `<link rel="manifest">` présent, aucun message dans les journaux ; lint des fichiers touchés sans nouvelle erreur. **Pas de test navigateur** (Chrome headless non lancé pour ce lot).

**Tests navigateur** (production : `npm run build` puis `npm run start`, HTTPS ou localhost requis pour le service worker)
- [ ] P1 · Connecté·e, espace d'une salle : ouvrir une voie, la fermer, la rouvrir (2ᵉ ouverture sans appel API : IndexedDB `OblykDatabase`, onglet Application des outils de développement)
- [ ] P1 · Outils de développement › Application : manifeste lu (nom, icônes), service worker « activated » ; pas d'erreur dans la console
- [ ] P1 · Salle › modifier la vignette d'une voie : le cadre de recadrage s'affiche avec ses styles, enregistrement OK
- [ ] P2 · Falaise › QR code des coordonnées GPS : s'affiche
- [ ] P2 · Matomo (avec `VUE_APP_MATOMO_URL` renseignée) : une requête `matomo.php` par page affichée, y compris en navigation interne ; aucune si le cookie `matomo_ignore` est posé et que l'on a refusé
- [ ] P2 · Mise à jour : rebuild avec un changement, recharger : le message « nouvelle version » apparaît, le bouton recharge sur la nouvelle version
- [ ] P3 · Sentry : avec un DSN, `throw` volontaire dans la console → évènement reçu

### Lot 2.7 — Finitions — codé le 07/12/2026

- **ESLint** : `npm run lint` passe, **0 erreur** (54 au début du lot), 2 avertissements. `eslint.config.mjs` : arguments de callbacks et `catch (err)` inutilisés tolérés (`args: 'none'`, `caughtErrors: 'none'`, comme avec l'ancienne config `@nuxtjs`), `vue/multi-word-component-names` et `no-dynamic-delete` désactivés (7 composants historiques : `Home`, `Note`, `Compass`, `Season`, `Seasons`, `Sparkbar`, `Spinner` ; renommage hors périmètre). Corrigé dans le code : `{ ...this.$route.query } || {}` → `{ ...this.$route.query }` (6 fichiers, anomalie du lot 2.1, sans effet), `v-once` sur les `<template #slot>` de `GymRouteTable` et `ContestJudgeCard` (sans effet en Vue 3 ; le slot se redessine comme les autres), blocs `catch` vides commentés (`ShareBtn`, `03.auth.js`), `fromNow` et `object = null` inutiles. `eslint --fix` a réordonné les attributs et la syntaxe `v-slot` (avertissements de style) ; **2 avertissements restants** non automatiques : `FriendAscents.vue:24` (variable `userIndex` masquée) et `guide-books.vue:69` (ordre `head` / `computed`).
- **CI** (`.github/workflows/PR.yml`) : inchangée, elle lance déjà `npm ci`, `npm run lint`, `npm run build` ; `node-version-file: package.json` lit `engines` (24.x.x). Build et lint vérifiés en local avec Node 24.16.0.
- **Docker / Makefile** : inchangés (image `node:24.16.0`, port 4500, `npm run dev` / `lint`).
- **Capistrano** (`config/deploy.rb`) : copie des fichiers client depuis `.output/public/_nuxt` (au lieu de `.nuxt/dist/client`).
- **PM2** : `ecosystem.config.js.example` → `ecosystem.config.cjs.example` (nécessaire avec `"type": "module"`), lance `.output/server/index.mjs` ; `.gitignore` complété.
- **`AGENTS.md`** : pile (Nuxt 4, Vue 3, Pinia, Vuetify 4, chart.js 4, Leaflet direct, plugins maison `$auth` / `$axios`), concerns en deux parties (composable + mixin), `definePageMeta`, `<nuxt-page>`, Pinia en Options API, `APP_ENV_KEYS`, `beforeUnmount`, `import.meta.client`.

**Reste à faire côté serveur (hors dépôt, à ne pas faire sans toi)**
- Unités systemd `oblyk-app@<port>` : remplacer le démarrage de Nuxt 2 par `node .output/server/index.mjs` avec `PORT=%i` (et `NITRO_HOST` si besoin), après le build sur le serveur. Pour activer Sentry côté serveur : `node --import ./.output/server/sentry.server.config.mjs .output/server/index.mjs`.
- Nginx : si `/_nuxt/` est servi depuis le dossier partagé `shared/_nuxt` (tâche `publish_assets`), vérifier que le chemin reste valable (Nuxt 4 écrit aussi dans `/_nuxt/`).
- `assetlinks.json` : voir le lot 2.4 bis (le lien Capistrano est passé de `static/.well-known/` à `public/.well-known/`) ; déplacer le fichier dans `shared/` des serveurs avant le premier déploiement, puis vérifier que `/.well-known/assetlinks.json` répond.
- Variables `.env` de production : `VUE_APP_*` lues **au build** (valeurs fixées dans le bundle), comme en Nuxt 2.
- Supprimer `public/sw.js` (ancien service worker Nuxt 2, voir lot 2.6).

**Vérifié** : lint (0 erreur), build, serveur de production (`/`, `/crags/1/test`, `/maps/crags`, `/sw.js` en 200).

### Compte rendu final des lots 2.5 à 2.7 — 09/12/2026

**En une phrase** : l'application tourne en Nuxt 4 / Vue 3 / Vuetify 4. Le code des trois lots est fait et vérifié par script et dans Chrome headless (plus de 300 pages, avec et sans compte, dont l'administration de deux salles). Restent ton contrôle visuel, quelques parcours qui demandent des données ou des droits, et le déploiement serveur.

**État au 09/12/2026**
- Commité jusqu'à `3adf04f3`, plus les corrections du 09/12/2026 (non commitées) : 22 fichiers de `app/` et ce fichier.
- `npm run lint` : 0 erreur, 2 avertissements de style (`FriendAscents.vue:24`, `guide-books.vue:69`). `npm run build` : OK en 1 min 23 s (Node 24.16.0), 15 avertissements non bloquants (i18n legacy déprécié, Sentry sans jeton, `@import` Sass, `css.devSourcemap`, Vite PWA, taille des fichiers JS).
- Pages parcourues dans Chrome headless sans erreur ni avertissement Vue : 76 pages publiques (production), 107 pages avec le compte de test, 62 pages d'administration de la salle 663, 20 de la salle 3, formulaires de création, menu de gauche, localisation. Le parcours en dev de 301 routes ne remonte plus de composant non résolu ni d'écart d'hydratation (seulement les erreurs dues aux identifiants factices).

**Ce qui a été fait**

| Lot | Contenu | Volume |
|---|---|---|
| 2.5 Vuetify 4 | `eslint-plugin-vuetify` (`recommended-v4`) puis scripts et corrections à la main : variantes et tailles des boutons, couleurs, `v-img` (`cover`), listes (`#prepend` / `#append`), steppers, tableaux, sélecteurs de date, slots des sélecteurs, typographie Material 3, styles globaux (`main.scss`, `variables.scss`) | 709 fichiers |
| 2.6 Bibliothèques | localforage, Matomo, PWA (`@vite-pwa/nuxt`), Sentry (`@sentry/nuxt`), styles de vue-cropper ; graphiques (Chart.js 4), ActionCable et robots faits plus tôt | 5 plugins / configurations |
| 2.7 Finitions | Lint de 54 erreurs à 0, Capistrano (`.output/public/_nuxt`), PM2 en `.cjs`, `AGENTS.md` | — |

**Défauts trouvés en test et corrigés** (détails dans les sections des lots et le journal)
- *Vuetify 4* : fils d'Ariane vides (39 pages), slots `item.raw`, avatars de liste mal placés, lignes de voies, `location` sur 18 boutons, voile d'envoi des formulaires (`OverlayForm` : `contained`), état actif perdu (6 `v-model` → `:active`), boutons `outlined`, texte blanc sur photos, couleur des contrôles de sélection, police et tailles de texte, marges des paragraphes, menu jusqu'en haut de page, icônes et logos du menu.
- *Vue 3* : objets Three.js sous Proxy (`markRaw`), `DownToCloseDialog` (`contentEl`), `v-once` dans des listes, `<p>` contenant des composants Vuetify (28 fichiers → `<div>`), environnement d'une navigation en retard (`$router.currentRoute`), 20 appels API lancés dans `created` aussi au rendu serveur (→ `mounted`).
- *Hérités de Nuxt 2, corrigés en route* : toast rejoué au démarrage, localisation (`longitude`, double suivi), `DateOfBirthInput` / `DatePickerInput` (bouton OK cassé), `ContestParticipantsStatistics`, `Sparkbar`, `watch` mal formé, `fullColors`, défilement de `ascents/outdoor/new.vue` et son lien reconstruit.

**Changements de comportement à connaître**
- `DatePickerInput` : la date n'est envoyée qu'au clic sur OK, « Annuler » restaure la valeur précédente (avant : envoyée dès le clic sur un jour). `DateOfBirthInput` s'ouvre sur l'année.
- Mise à jour de l'application (PWA) : le message « nouvelle version » s'appuie sur `$pwa.needRefresh`, le bouton recharge sur la nouvelle version.
- Les 7 boutons `outlined` seuls sans couleur ont une bordure discrète (bordure pleine en Vuetify 2).
- Les squelettes `type="list"` (vides en Vuetify 2) affichent maintenant 3 lignes.

**Reste à faire avant la mise en production**
1. **Ton contrôle visuel** (non vérifiable par script) : espacements des 28 `<p>` devenus `<div>` et des titres / paragraphes / listes (reset de Vuetify 2 repris partiellement) ; position des 18 boutons sans `location` ; interrupteurs, cases et curseurs en `primary` ; fils d'Ariane ; menu de gauche en clair et en sombre ; tailles de la typographie Material 3 ; voile d'envoi dans un formulaire en fenêtre ou en carte (spinner centré).
2. **Parcours impossibles avec les données locales** : modification d'un·e ouvreur·se, impression des étiquettes (fichiers ActiveStorage absents de l'API locale), enregistrement réel des formulaires, éditeurs 3D, tracé de prises, bouton « Répondre » d'un commentaire, éditeur de spray wall, `ascents/outdoor/new` avec `crag_id` et `crag_route_id`.
3. **Liste de tests du lot 2.6, pas encore passée** : cache IndexedDB des voies, manifeste et service worker, recadrage des vignettes, QR code, Matomo, message de mise à jour, Sentry (section « Lot 2.6 »).
4. **Déploiement serveur, avec toi** (section « Lot 2.7 ») : unités systemd sur `.output/server/index.mjs` (avec `--import` pour Sentry côté serveur), chemin `/_nuxt/` de nginx, `assetlinks.json` dans `shared/`, `.env` de production (lu au build), suppression de `public/sw.js`, vérification du nettoyage des anciens caches Workbox.

**Anomalies connues, non corrigées**
- `/videos/1` et `/comments/1` plantent quand l'API ne renvoie pas d'auteur·ice (pages sans garde, données anciennes) ; `videos/[videoId]/index.vue:47` reconstruit le lien `/climbers/…`.
- `bg-green-darken-5` (page de compétition) : nuance inexistante, sans effet comme en Nuxt 2.
- `display.mobile` vaut `true` au rendu serveur : le menu de gauche apparaît après le chargement sur ordinateur (décalage de 300 px), **comme en production Nuxt 2**. Pistes notées au journal du 09/12/2026 (user-agent recommandé), après la migration.
- Bruit de développement sans effet en production : `definePageMeta` (NUXT_E1007), i18n legacy déprécié, `preload` d'images non utilisées.
- Dette à prévoir : mode legacy de vue-i18n (retiré dans `@nuxtjs/i18n` 11), `@import` Sass (retiré dans Dart Sass 3).

## Phase 1 — préparation sur Nuxt 2

| Lot | Contenu | État |
|---|---|---|
| 1.1 | Bus `$root.$emit / $on / $off` → `$bus.emit / on / off` | Fait le 06/12/2026, test navigateur rapide OK ; anomalies corrigées |
| 1.2 | `v-model` des composants : `value` / `input` → `modelValue` / `update:modelValue` (option `model:`) | Fait le 06/12/2026, lint + build OK, test navigateur rapide OK |
| 1.3 | i18n : `%{x}` → `{x}` (923 occurrences, `lang/` + composants) | Fait le 06/12/2026, lint + build OK, rendu vérifié par script, test navigateur rapide OK |
| 1.4 | `vue2-leaflet` → Leaflet directement | Fait le 06/12/2026 : 1.4.a à 1.4.e (tests navigateur OK) ; 1.4.f (dépendances) fait, test navigateur à faire |
| 1.5 | Retrait de `vue-lazy-hydration` (5 fichiers ; désinstallation avec accord) | **Reporté en phase 2** (voir plus bas) |
| 1.6 | `process.env.VUE_APP_*` regroupés dans un module de configuration | Fait le 06/12/2026, lint + build OK, valeurs vérifiées dans le bundle, test navigateur rapide OK |
| 1.7 | `OblykApi` : `CancelToken` → `AbortController` | Fait le 06/12/2026, lint + build OK, testé en Node, test navigateur rapide OK |
| 1.8 | Déclarer `emits` dans les composants (ignoré par Vue 2.7, indispensable en Vue 3 pour les événements aux noms natifs : `input`, `click`, `change`…) | Fait le 06/12/2026, lint + build OK |
| 1.9 | Préparation issue de la phase 0 : `require('luxon')` → `import`, commentaire en tête de `<template>` | Fait le 06/12/2026, lint + build OK, test navigateur rapide OK |

### Lot 1.1 — bus d'événements

**Ce qui a changé**

- Nouveau plugin `plugins/event-bus.js` (déclaré dans `nuxt.config.js`), injecté en `$bus`. Pas de dépendance ajoutée : `mitt` ne transmet qu'un argument par émission alors qu'on en passe plusieurs (`alertFromApiError, err, 'area'`).
- 354 appels remplacés dans 233 fichiers (282 `emit`, 36 `on`, 36 `off`), y compris 3 dans des templates (`@mouseenter="$bus.emit(...)"`) et l'appel dynamique de `CragRouteFigures.vue:155` (`this.$bus.emit(this.eventTrigger, …)`).
- `AGENTS.md` mis à jour (exemples `alertFromApiError` et section « Component communication »).
- Le plugin se portera tel quel en Nuxt 4 (`defineNuxtPlugin` + `provide: { bus }`).

**Sémantique conservée** (vérifiée par un test Node du plugin)

- `emit(event, ...args)` transmet tous les arguments.
- `off(event)` **sans handler retire tous les écouteurs** de l'événement, comme `$root.$off(event)` avant.
- L'erreur d'un écouteur n'empêche pas les autres de s'exécuter.

**Différence de comportement (mineure)** : une erreur dans un écouteur était traitée par Vue avec le composant racine, ce qui pouvait afficher la page d'erreur Nuxt. Elle est maintenant passée à `Vue.config.errorHandler` sans composant : elle est journalisée et remontée (Sentry), mais sans page d'erreur.

**Anomalies trouvées — corrigées le 06/12/2026**

1. Les `off(event)` sans handler retirent aussi les écouteurs des autres composants. Événements concernés, écoutés deux fois :
   - `activeSector` et `setMapViewOnSector` : `GymSpacePlan.vue` et `GymSpaceThreeD.vue` ;
   - `ReFetchGymSpace` : `pages/gyms/…/_gymSpaceName/index.vue` et `concerns/GymSpaceConcern.js` ;
   - `searchCragRoutesResults` : `CragRoutes.vue` et `pages/ascents/outdoor/new.vue`.

   Si l'un est démonté pendant que l'autre reste affiché, le second n'écoute plus (défaut antérieur au lot). **Corrigé** : ces composants passent une méthode à `on` et à `off` (`this.$bus.on('activeSector', this.activeSector)`). Nouvelles méthodes : `GymSpacePlan.activeAndSetMapViewOnSector`, `GymSpaceThreeD.highlightSectorById`, `onReFetchGymSpace` dans la page espace. Les autres écouteurs (un seul composant par événement) gardent `off(event)`.
2. Événements émis mais jamais écoutés :
   - `authorFromApiError` (`concerns/AuthorConcern.js:24`) : faute de frappe, **remplacé par `alertFromApiError`** (l'erreur de chargement d'un auteur s'affiche désormais) ;
   - `hideLeafletMapLayerSelector` (`components/forms/MapInput.vue`) : redondant avec l'appel par `$refs` de la ligne précédente, **émission supprimée** ;
   - `reloadFeed` : `components/users/SettingFeed.vue` n'était importé nulle part (reste de l'ancien fil, dont l'écouteur a été supprimé par le commit 7c6149cb) : **composant supprimé**. Ses clés i18n sont désormais inutilisées (`components.feed.settings.*`, `components.user.aroundFeedLabel`, `newGuideBookLabel`, `newsFeedLabel`, `saveMyPreference`, `subscribeFeedLabel`) : à nettoyer dans les deux fichiers `lang/`.
3. Avertissement de lint préexistant, sans lien avec le lot : `components/gymRoutes/GymRouteInfo.vue:85` (`vue/multiline-html-element-content-newline`).

**Tests navigateur** (console ouverte, navigation interne **et** F5) — test rapide OK le 06/12/2026, à compléter après les corrections d'anomalies

- [ ] P1 · Erreur de chargement d'un auteur (`/authors/<id inexistant>`) : l'alerte s'affiche
- [ ] P1 · Espace de salle avec plan 2D **et** 3D : passer de l'un à l'autre, puis survol d'un secteur → les deux réagissent toujours
- [ ] P1 · Alertes : erreur API sur un formulaire (`alertFromApiError`), message de succès et d'erreur simple, dans le layout `default` **et** `contest`
- [ ] P1 · Espace de salle (plan 2D) : survol d'un secteur dans la liste (`activeSector`), « voir le secteur » depuis une voie (`setMapViewOnSector`), édition du polygone d'un secteur (`startEditSectorPolygon` / `stopEditingSectorPolygon`), recentrage (`setMapView`), couleur de test (`setTestColour`)
- [ ] P1 · Espace de salle en 3D : `activeSector` et `setMapViewOnSector`
- [ ] P1 · Admin secteur : démonter les voies d'un secteur (`dismountGymRoutesInSector`), rechargement de la liste (`reloadSpaceRoutes`)
- [ ] P2 · Espace de salle : menu d'actions, couleur des secteurs (`showEditingSectorColor`), aide à l'édition (`showEditingExplain`), mise à jour de l'espace (`ReFetchGymSpace`)
- [ ] P2 · Falaise : liste des voies, recherche (`searchCragRoutesResults`, `clearRouteSearchGiveFocus`), ouverture d'une voie dans le tiroir (`getCragRouteInDrawer`), rechargement après ajout (`reloadCragRouteList`)
- [ ] P2 · Nouvelle voie de falaise : affichage des voies similaires (`showSimilarRoute`)
- [ ] P2 · Croix outdoor (`/ascents/outdoor/new`) : recherche de voie (`searchCragRoutesResults`) ; croix depuis une voie (`reloadAscentCragRoute`)
- [ ] P2 · Changement de bannière d'une falaise, d'un secteur, d'une voie, d'une zone (`update…BannerSrc`)
- [ ] P2 · Messagerie : réception d'un message en temps réel (`receivedConversationMessage`, ActionCable), défilement vers le bas, bascule liste ⇄ conversation sur mobile
- [ ] P2 · Galerie photo : navigation dans la visionneuse (`LightBoxChangeSelectedIndex`)
- [ ] P3 · Séance d'escalade : rechargement (`reloadClimbingSession`)
- [ ] P3 · Cartes : recentrage sur le GeoJSON (`fitMapOnGeoJsonBounds`), popup de localisation (`ShowLocalizationPopup`)

### Lot 1.2 — `v-model` des composants

**Principe** : en Vue 3, `v-model` sur un composant passe la prop `modelValue` et écoute `update:modelValue`. On adopte ces noms dès maintenant ; en Vue 2, l'option `model: { prop: 'modelValue', event: 'update:modelValue' }` fait le lien. **En Nuxt 4, il suffira de supprimer les lignes `model:`** (option retirée en Vue 3).

**Ce qui a changé** (transformation par script, diff relu)

- 71 composants : ajout de l'option `model:`, prop `value` → `modelValue` (y compris le `watch`), 102 `this.value` → `this.modelValue`, 78 `$emit('input', …)` → `$emit('update:modelValue', …)`. Le template de `MapInput.vue` lisait `value.latitude…` : passé en `modelValue`.
- Les `item-value="value"` (chaînes statiques Vuetify) et les `value` des listes d'options (`{ text, value }`) ne sont pas touchés.
- Parents : 21 écouteurs `@input` posés **en plus** de `v-model` passés en `@update:modelValue` (syntaxe valable en Vue 2 et 3), dans `LevelsForm`, `RankingSystemForm`, `AscentGymMultiCheckDialog`, `ColorOrderInput`, `ContestForm`, `ContestRoutesRealised`, `admins/routes/cross-statistics.vue`.
- Code mort supprimé : `CountryCodeInput`, `LabelLayoutOptionInput`, `TimePickerInput` (importés nulle part).

**Piège rencontré** : la recherche des usages par nom de balise ne suffit pas, des composants sont importés sous un autre nom (`CombinedRankingTypeInput` pour le fichier `CombinedRakingTypeInput.vue`, `IndoorClimbingStylesInput`) ou en import paresseux (`const MapInput = () => import(...)`). Il faut partir des `import` de chaque fichier.

**Hors périmètre, notés pour plus tard**

- `ClimbingStyleBtn`, `OpenerBtn`, `OutdoorSearchField` émettent un événement `input` qui n'est pas un `v-model` (écouté par `@input`). En Vue 3, un écouteur `input` non déclaré dans `emits` est aussi posé sur l'élément racine : `OutdoorSearchField` recevrait les événements natifs de son champ texte. À traiter au lot 1.8 (déclaration `emits`, ou renommage de l'événement).
- `QrCodeBtn` a une prop `value` qui n'est pas un `v-model` : laissée telle quelle.

**Anomalies (non corrigées)**

- `LocalityUserFilter` modifie directement l'objet reçu en `v-model` (`filters: this.modelValue`, puis `v-model="filters.level"`) au lieu d'émettre une copie : ça marche parce que le parent partage la même référence, mais c'est contraire à la règle « copier avant de modifier ».
- `AscentFiltersForm` est utilisé avec `v-model` mais ne lit jamais la valeur reçue (il n'avait pas de prop `value`) : le `v-model` ne sert qu'à remonter les filtres.
- `CombinedRakingTypeInput.vue` : faute de frappe dans le nom du fichier (`Raking` au lieu de `Ranking`).

**Tests navigateur** (console ouverte ; vérifier que la valeur s'affiche **et** remonte au formulaire)

- [ ] P1 · Admin salle → niveaux (`LevelsForm`) : système de cotation, représentation, couleurs (ordre + couleur) ; le bouton d'enregistrement s'active après modification (`@update:modelValue="changes = true"`)
- [ ] P1 · Admin salle → classement (`RankingSystemForm`) : changer le système, enregistrer
- [ ] P1 · Croix multiples en salle (`AscentGymMultiCheckDialog`) : statut, mode d'assurage, date
- [ ] P1 · Compétition : formulaire de compétition (dates), saisie des résultats d'un·e participant·e (`ContestRoutesRealised` → enregistrement à chaque changement)
- [ ] P1 · Admin salle → statistiques des croix : sélecteur de dates
- [ ] P2 · Formulaires de lieu avec carte (`MapInput`) : falaise, secteur, parking, salle, point de vente — clic sur la carte, déplacement du marqueur, affichage des coordonnées et de la région sous la carte
- [ ] P2 · Formulaire de falaise / secteur / voie : selects (roche, orientation, saisons, ensoleillement, pluie, type d'approche, ancrages, départ, inclinaison…)
- [ ] P2 · Formulaire de voie de salle : styles, ouvreur·euses, niveau, cotation
- [ ] P2 · Sélection multiple de voies de salle (`GymRouteListItem` avec `v-model`)
- [ ] P2 · Recherche de grimpeur·euses (`LocalityUserFilter`), filtres du carnet outdoor (`AscentFiltersForm`, pages `home/ascents/outdoor` et `analytiks`)
- [ ] P2 · Recherche de voie dans une falaise (`CragRouteSearch`)
- [ ] P3 · Inscription (date de naissance), profil (genre), étiquettes de salle (police, alignement, bordure)

### Lot 1.3 — i18n : `%{x}` → `{x}`

**Pourquoi** : la syntaxe Rails `%{x}` est supprimée dans vue-i18n 10 (Nuxt i18n v10) ; `{x}` marche dans toutes les versions.

**Équivalence vérifiée dans le code de vue-i18n 8** (`parse()` du formateur) : un `%` suivi de `{` est simplement ignoré, donc `%{x}` et `{x}` donnent exactement le même résultat.

**Ce qui a changé** : 923 `%{` → `{` dans 65 fichiers (`lang/fr-FR.js`, `lang/en-US.js` et blocs `i18n: {}` des composants et concerns). Aucune occurrence hors messages (les `0% {` des `@keyframes` CSS ne sont pas concernés). Les deux fichiers `lang/` gardent le même nombre de lignes (3469).

**Vérification** : script Node qui charge les fichiers `lang/` avant (HEAD) et après dans vue-i18n 8 et compare le rendu de chaque message avec ses paramètres, via `t` et `tc` (pluriels 0, 1, 2) : 5 436 messages, dont 496 avec paramètres, **0 différence**. Les blocs `i18n: {}` des composants n'ont pas été testés par script : même remplacement mécanique.

**Tests navigateur** (rapides, le risque est faible)

- [ ] P2 · Titre d'onglet d'une falaise (`metaTitle` avec `{name}` et `{region}`), en français et en anglais
- [ ] P2 · Un message avec pluriel et paramètre (ex. « 3 commentaires »)
- [ ] P3 · Un bouton « Modifier <nom> » ou « Retour à <nom> »

**À prévoir pour la phase 2 (vue-i18n 10)**, relevé pendant ce lot :

- `$tc` supprimé : 153 appels à passer en `$t(key, n)`.
- `@` est un caractère spécial (messages liés) : 1 message dans chaque langue (`BLACKLIST : … competition@ffme.fr`) à écrire `competition{'@'}ffme.fr`.
- HTML dans les messages : 97 messages de `lang/fr-FR.js` contiennent des balises (affichés en `v-html`). vue-i18n 9+ avertit par défaut (`warnHtmlMessage`) : à désactiver ou à traiter.
- 115 messages avec `|` (pluriels) : syntaxe inchangée.
- Lint : `pages/crags/_cragId/_cragName/guide-books.vue:61` a un avertissement préexistant (`vue/order-in-components`, `head` après `created`), sans lien avec le lot.

### Lot 1.4 — `vue2-leaflet` → Leaflet directement (plan)

**Inventaire** (06/12/2026) : 7 composants, ~4 600 lignes.

| Composant | Lignes | Utilisé par | Fonctions Leaflet | Particularités |
|---|---|---|---|---|
| `components/photos/PhotoMap.vue` | 109 | 1 | carte, fond de carte, zoom, GeoJSON | le plus simple : pilote |
| `components/forms/MapInput.vue` | 240 | 5 formulaires (falaise, secteur, parking, salle, point de vente) | carte, fonds Mapbox, zoom, marqueur déplaçable, GeoJSON, contrôle contenant un composant Vue (sélecteur de fond) | import paresseux |
| `components/approaches/forms/ApproachForm.vue` | 280 | 3 | GeoJSON, contrôle, **polyligne éditable** (`leaflet-editable`) | |
| `components/crags/forms/CragMapEditForm.vue` | 829 | 1 | GeoJSON, contrôle, **polyligne éditable**, `leaflet-textpath` (`setText`) | |
| `components/gymSpaces/GymSpacePlan.vue` | 357 | 1 | `CRS.Simple`, image en fond (`LImageOverlay`), **polygones éditables**, contrôle | pas de `client-only` (la carte n'est créée qu'au `mounted`) |
| `components/sprayWalls/SprayWallMapEditor.vue` | 875 | 1 | `CRS.Simple`, image en fond, **polygones éditables** (prises) | pas de `client-only` |
| `components/maps/LeafletMap.vue` | 1 908 | 14 pages | **clusters** (`vue2-leaflet-markercluster`), 3 GeoJSON, cercles, marqueurs + infobulle, polylignes, 3 contrôles contenant des composants Vue (fonds, localisation, légende), 11 accès `mapObject` | carte générale du site, la plus risquée |

Les mixins `MapMarkerHelpers`, `MapPopupHelpers`, `MapDrawingHelpers` produisent des icônes et du HTML : rien à changer. Aucun `$mount` ni `Vue.extend` dans les cartes. Le CSS Leaflet est importé dans chaque composant (`leaflet/dist/leaflet.css`) ; celui des clusters est copié dans `assets/leaflet-marker-cluster.scss`.

**Méthode proposée** (identique pour chaque composant)

- La carte est créée dans `mounted` sur un `<div ref>` (`L.map(...)`) et détruite dans `beforeDestroy` (`map.remove()`). Elle n'existe jamais côté serveur, ce qui supprime le risque de fuite mémoire SSR.
- **Les objets Leaflet ne vont jamais dans `data()`** : ils sont rangés sur `this` (`this.map = …`) sans être déclarés, donc non réactifs. En Vue 3, un objet Leaflet rendu réactif (proxy) casse Leaflet ; en Vue 2, c'est seulement lent.
- Les props qui changent (centre, zoom, GeoJSON…) sont suivies par des `watch` qui mettent à jour la couche Leaflet (`setView`, `clearLayers` + `addData`…), comme le faisait `vue2-leaflet`.
- Les contrôles qui contiennent un composant Vue (`<l-control>`) : le composant reste rendu dans le template, puis son élément est déplacé dans un `L.Control` créé dans `mounted`.
- Petits utilitaires partagés (un seul fichier, à placer dans `services/leaflet/`) : création des fonds de carte Mapbox et OSM (le même code est aujourd'hui copié dans 3 composants), contrôle contenant un élément Vue. Pas de réécriture de composants façon `vue2-leaflet`.
- Les événements (`@click`, `@moveend`, `@zoom`…) deviennent des `map.on(...)`.

**Sous-lots** (chacun : code, lint + build, test navigateur avant le suivant)

| Sous-lot | Contenu | Dépendances |
|---|---|---|
| 1.4.a | `PhotoMap` (pilote) + utilitaires partagés | aucune |
| 1.4.b | `MapInput` (marqueur déplaçable, contrôle Vue) | aucune |
| 1.4.c | `ApproachForm`, `CragMapEditForm` (polylignes éditables, `leaflet-textpath`) | `leaflet-editable` utilisé directement |
| 1.4.d | `GymSpacePlan`, `SprayWallMapEditor` (`CRS.Simple`, image, polygones éditables) | `leaflet-editable` |
| 1.4.e | `LeafletMap` (clusters, couches multiples, 3 contrôles Vue) | `leaflet.markercluster` utilisé directement |
| 1.4.f | Nettoyage : retrait de `vue2-leaflet`, `vue2-leaflet-editable`, `vue2-leaflet-markercluster` ; ajout de `leaflet-editable` et `leaflet.markercluster` en dépendances directes ; `transpile` de `nuxt.config.js` à revoir | **accord requis** |

**Dépendances (accord donné le 06/12/2026)** : `leaflet-editable` (1.3.0) et `leaflet.markercluster` (1.5.3) sont déjà installés, mais seulement comme dépendances de `vue2-leaflet-editable` et `vue2-leaflet-markercluster`. Ils seront déclarés dans `package.json` et les trois paquets `vue2-leaflet-*` retirés au sous-lot 1.4.f.

**Banc de test jsdom** (hors projet, dans le scratchpad de la session) : hooks Node qui résolvent `~/` et `@/`, compilent les `.vue` avec `vue/compiler-sfc` (Vue 2.7) et ignorent le CSS ; le vrai composant est monté avec Vue 2 dans un DOM `jsdom` (déjà présent dans `node_modules`, dépendance indirecte). Permet de vérifier la création de la carte, les couches, les mises à jour par `watch` et la destruction sans navigateur. Limite : `jsdom` ne calcule pas de tailles ni ne charge les tuiles, le rendu visuel reste à tester dans le navigateur.

#### 1.4.a — `PhotoMap` (pilote) — fait le 06/12/2026

- Nouveau `services/leaflet/LeafletHelpers.js` : catalogue des fonds de carte `BASE_LAYERS` (`relief` Esri, `reliefMapbox`, `satellite`, `detailedRelief` CyclOSM ; URL et attributions reprises à l'identique de `MapInput`), `baseTileLayer(key)`, `destroyMap(map)`. Le contrôle contenant un composant Vue sera ajouté au 1.4.b, premier composant qui en a besoin.
- `components/photos/PhotoMap.vue` réécrit sans `vue2-leaflet` : carte créée dans `mounted` (centre et zoom 14 comme avant, zoom en haut à droite, fond Esri, couche GeoJSON avec l'icône photo), `watch` sur `photo` (recentrage `panTo` comme `vue2-leaflet`, marqueur remplacé), destruction dans `beforeDestroy`. Le `<client-only>` interne est retiré (la carte n'est créée qu'au `mounted`, et le parent `PhotoCardInfo` garde son propre `<client-only>`).
- Test jsdom : carte créée, zoom en haut à droite, 1 marqueur avec l'icône photo, fond et attribution Esri, zoom 14 et bon centre, carte non réactive ; changement de photo par le parent → toujours 1 marqueur, déplacé, carte recentrée ; démontage → carte Leaflet détruite ; aucune erreur ni avertissement Vue.

**Tests navigateur**

- [x] P2 · Photo d'une falaise (ou d'un secteur) avec localisation → onglet carte : fond de carte, marqueur photo, zoom +/−, attribution ; console sans erreur (test rapide OK le 06/12/2026)
- [ ] P3 · Passer d'une photo à l'autre dans la galerie avec l'onglet carte ouvert : le marqueur suit

#### 1.4.b — `MapInput` — fait le 06/12/2026

**Comportement de `vue2-leaflet` relu dans son code source et reproduit** :
- centre (`defaultLatitude` / `defaultLongitude`) : `panTo` seulement si le centre demandé diffère du dernier centre imposé. Important car `CragForm` (et les autres formulaires) recopie la position cliquée dans `data.latitude` : la carte se recentre sur le point cliqué, et le zoom de `GymForm` passe de 4 à 13 au premier clic (`defaultZoom` suivi par `setZoom`) ;
- GeoJSON : `watch` profond, `clearLayers` puis `addData` ;
- marqueur : `setLatLng` seulement si la position change ;
- `<l-control>` : les clics dans le contrôle ne sont pas transmis à la carte (`disableClickPropagation`).

**Ce qui a changé**
- `LeafletHelpers.js` : ajout de `addVueControl(map, element, position)` (contrôle Leaflet qui contient l'élément d'un composant Vue ; Vue continue de le mettre à jour).
- `components/forms/MapInput.vue` réécrit : la carte est créée dans un `div` interne (taille 100 %, la règle CSS `.map-selector .leaflet-container { cursor: crosshair }` s'applique toujours) ; le sélecteur de fond (`LeafletLayerSelector`) est rendu dans un conteneur caché puis déplacé dans un contrôle en haut à droite, sous le zoom ; les 4 fonds viennent de `BASE_LAYERS` ; un changement de fond retire l'ancienne couche (l'attribution suit) ; marqueur déplaçable et icônes hors de `data()` (non réactifs) ; destruction dans `beforeDestroy`. Le `<client-only>` interne est retiré (les 5 formulaires parents ont le leur).

**Test jsdom** (Nominatim remplacé par une réponse factice, aucune requête externe) : contrôles dans l'ordre (zoom puis sélecteur), sélecteur sorti du conteneur caché, fond Esri, 2 marqueurs (GeoJSON + déplaçable), zoom 13 et centre ; clic sur la carte → sélecteur refermé, géocodage avec la position arrondie, marqueur déplacé, valeur remontée au parent ; centre et zoom suivis quand le parent les change ; glisser-déposer du marqueur ; changement de fond (URL, une seule couche, attribution remplacée) ; GeoJSON modifié en profondeur puis vidé ; clic dans le contrôle non transmis à la carte (test validé en neutralisant `disableClickPropagation` : il échoue alors) ; fond mémorisé dans `localStorage` restauré au montage ; destruction ; aucune erreur Vue.

**Anomalie (non corrigée)** : `getHtmlPopup(type, data)` (mixin `MapPopupHelpers`) est appelée avec un seul argument (`this.getHtmlPopup(feature)`) dans `MapInput` et `ApproachForm` : aucune branche ne correspond, les popups des marqueurs GeoJSON (parkings / secteurs voisins) sont vides. Comportement conservé tel quel.

**Tests navigateur** (ouvrir la console)
- [ ] P1 · Nouvelle falaise : clic sur la carte → marqueur déplacé, carte recentrée et zoomée, ville / région affichées sous la carte, enregistrement
- [ ] P1 · Édition d'une falaise : la carte s'ouvre sur la bonne position ; glisser le marqueur
- [ ] P2 · Sélecteur de fond (icône calques en haut à droite) : changer de fond, le choix est conservé en rouvrant un formulaire ; cliquer dans le sélecteur ne déplace pas le marqueur
- [ ] P2 · Parking et secteur de falaise : les marqueurs voisins (GeoJSON) s'affichent
- [ ] P3 · Salle et point de vente : même vérification rapide

#### 1.4.c — `ApproachForm` et `CragMapEditForm` — fait le 06/12/2026

**`vue2-leaflet-editable` relu** : `EditableMap` = `LMap` + option de carte `editable: true` (active `map.editTools` de `leaflet-editable`) ; `EditablePolyline` = `LPolyline` + `enableEdit()` au montage. Les deux composants importent maintenant `leaflet-editable` directement (`import 'leaflet-editable'`, déjà dans `build.transpile`).

**Ce qui a changé**
- `LeafletHelpers.js` : fond `esriSatellite` (imagerie Esri) ajouté au catalogue ; `baseTileLayer` accepte une clé ou une définition `{ url, attribution }` ; nouveau `switchTileLayer(map, couche, fond, options)` (remplace le fond affiché, garde la couche si le fond ne change pas). `MapInput` l'utilise aussi.
- Les listes de fonds gardent leurs `title` (libellé et mémorisation dans `localStorage`) : dans `ApproachForm`, « satellite » est l'imagerie Esri ; dans `CragMapEditForm`, c'est Mapbox (avec `maxZoom: 20`, comme avant).
- `ApproachForm` : la prop booléenne `map` existe déjà (afficher la carte ou non), la carte Leaflet reste donc dans `this.approachMap`. Elle est créée quand son conteneur apparaît, après le chargement du GeoJSON voisin (le formulaire est masqué avant). Nouvelle approche : `editTools.startPolyline()` ; édition : ligne existante (poids 2, pointillés `5px`) rendue éditable, et suivie si `approach.polyline` change. `newApproachPolyline` sort de `data()`.
- `CragMapEditForm` : la carte (`map`), le marqueur ou la ligne en cours d'édition (`editableMarker`) et l'icône d'édition (`editableIcon`) **étaient déclarés dans `data()`** (donc rendus réactifs par Vue) : ils sont maintenant non réactifs (initialisés dans `created`). La carte est créée au `mounted`, avant le chargement du GeoJSON, comme avant.
- **Code mort supprimé** : `<editable-polyline ref="editable-marker-line">` dans `CragMapEditForm` (ligne éditable vide, ref jamais utilisée).

**Tests jsdom**
- `ApproachForm` : nouvelle approche (GeoJSON voisin chargé avec `exclude_id: null`, carte créée après, tracé démarré, POST avec le tracé, retour à `<app_path>/maps`, fond « satellite » = imagerie Esri, destruction) ; édition (`exclude_id` = id de l'approche, ligne éditable avec son style, pas de nouveau tracé, PUT avec le tracé modifié, ligne suivie quand `approach.polyline` change) ; formulaire sans carte (`:map="false"`, comme dans `CragMapEditForm`) : pas de carte ni de GeoJSON, tracé inchangé envoyé.
- `CragMapEditForm` : carte créée au montage (zoom 16, `editTools`, Mapbox relief, `maxZoom` 20, attribut `map-style` conservé) ; styles du GeoJSON (autre falaise grisée et non cliquable, barre rocheuse grise épaisse avec texte `• `, approche marron en pointillés) ; ajout d'un parking (dessin, position enregistrée, pas de second ajout simultané) ; annulation (`reloadData(false)` : outil arrêté, GeoJSON restauré) ; édition d'une barre rocheuse par clic (éditable, rose, données chargées) puis inversion ; ajout d'une barre rocheuse (texte, tracé enregistré) ; destruction ; aucune erreur Vue.
- Banc de test complété pour `jsdom` (sans effet sur le projet) : détection SVG de Leaflet (`createSVGRect`), mesures SVG de `leaflet-textpath` (`getComputedTextLength`, `getTotalLength`), faux `$axios` pour `OblykApi`, extension `.js` ajoutée aux imports de paquets.

**Pour la phase 2 (Vue 3)** : `CragMapEditForm` range des positions Leaflet dans `data()` (`this.newLatLng = marker._latlng`). En Vue 2, ça fonctionne (Vue ajoute ses accesseurs sur le même objet) ; en Vue 3, il faudra y copier `{ lat, lng }`.

**Tests navigateur** (console ouverte) — test rapide OK le 06/12/2026
- [ ] P1 · Nouvelle approche (`/crags/…/approaches/new`) : tracer une ligne, enregistrer, retour à la carte de la falaise
- [ ] P1 · Édition d'une approche : déplacer un point de la ligne existante, enregistrer
- [ ] P1 · Édition de la carte d'une falaise (`/crags/…/maps/edit`) : ajouter un parking, une approche, une barre rocheuse (texte `•` le long de la ligne) ; modifier une barre rocheuse en cliquant dessus, l'inverser, enregistrer ; annuler une modification (croix) : la carte revient à l'état précédent
- [ ] P2 · Déplacer la falaise elle-même (clic sur son marqueur)
- [ ] P2 · Fonds de carte : « satellite » donne l'imagerie Esri dans le formulaire d'approche et Mapbox dans l'édition de carte ; zoom jusqu'au niveau 20 en édition de carte

#### 1.4.d — `GymSpacePlan` et `SprayWallMapEditor` — fait le 06/12/2026

**`vue2-leaflet` relu** : `LMap` retire les options `null`, démarre en `center [0, 0]`, `zoom 0` ; `LImageOverlay` = `L.imageOverlay(url, bounds)` (suivi par `setUrl` / `setBounds`) ; `LPolygon` = `L.polygon` avec `fill: true` ; les setters `setWeight`, `setFillOpacity`, `setDashArray`, `setColor`, `setFillColor` appellent tous `setStyle(...)` ; `EditablePolygon.enableEdit()` appelle `mapObject.enableEdit()`. Les props tableau (`lat-lngs`) sont suivies en profondeur : un nouveau tableau à chaque rendu du parent relançait `setLatLngs`.

**Ce qui a changé**
- Les deux cartes sont créées avec Leaflet directement (`crs: L.CRS.Simple`, `minZoom: -2`, `zoomSnap` / `zoomDelta` 0,2, `editable: true`, mêmes options qu'avant). `map`, `pictureMap`, `drawingSectorPolygon`, `drawingHoldPolygon` et `crs` **étaient déclarés dans `data()`** : ils sont maintenant non réactifs (initialisés dans `created`). `minZoom` devient une constante.
- Les polygones (secteurs, prises) sont des couches Leaflet rangées par id (`this.sectorLayers`, `this.holdLayers`) au lieu de refs `polygon-sector-<id>` / `polygon-hold-<id>`.
- `GymSpacePlan` : image du plan, zoom et bouton « vue d'ensemble » (contrôle Vue déplacé dans la carte par `addVueControl`) ; couleur des secteurs (`setTestColour`, couleur de l'espace) suivie par un `watch` ; clic sur la carte → `closeOpenedRoute`, clic sur un secteur → `filterBySector`. Le rechargement après un nouveau polygone détruit la carte et la recrée (le `v-if` sur `<editable-map>` le faisait). `setMapView` et `setMapViewOnSector` ne font rien si la carte n'existe pas (rechargement en cours) ou si le secteur n'a pas de polygone.
- `SprayWallMapEditor` : `syncHoldLayers()` remplace le `v-for` : ajout des nouvelles prises, mise à jour des points et du style, retrait des prises supprimées (édition coupée avant). Il est appelé quand `sprayWallHolds` change (en profondeur) et quand `editingHoldId` change ; la prise en cours d'édition garde les points de son éditeur, comme le faisait `editingLatLngs` (supprimé, il ne servait qu'au template). La sélection (`selectedHold`) ne fait que changer les styles. Le clic sur un polygone sélectionne la version à jour de la prise (recherchée par id).

**Différence de comportement (mineure)** : dans `GymSpacePlan`, après l'édition d'un polygone existant, un nouveau rendu du composant (par exemple changement de la couleur de test) remettait l'ancien tracé (données jamais rechargées pour un polygone existant). Ce n'est plus le cas : le tracé modifié reste affiché.

**Observation (non corrigée)** : `GymSpacePlan` copie la prop `gymSpace` dans `gymSpaceData` au montage, mais la couleur des secteurs vient toujours de la prop (`gymSpace.sectors_color`). Comportement conservé.

**Retour du test navigateur (06/12/2026) — prise cachée sans effet : cause côté API, pas dans ce lot.** Le composant reçoit bien la prise mise à jour par ActionCable et applique ou retire les pointillés (vérifié dans `jsdom`). Mais l'API locale (`localhost:3000`) est sur `master`, où `spray_wall_hold_params` n'autorise que `active` et `points` : `hidden_hold` est ignoré en silence (réponse 204, aucune modification, pas de diffusion du changement). L'autorisation est dans le commit `d261b93` de la branche API `devel/spray-wall-improvment`, pas encore fusionnée. À retester avec cette branche.

**Tests jsdom**
- `GymSpacePlan` : carte (`CRS.Simple`, `minZoom`, `editTools`), image du plan, contrôles dans l'ordre (zoom puis vue d'ensemble) ; secteurs sans polygone ignorés ; style par défaut ; couleur de test appliquée puis retirée ; sélection (`activeSector`) ; clic DOM sur un secteur → filtre puis clic propagé à la carte (`closeOpenedRoute`) ; `setMapViewOnSector` (zoom conservé) et `setMapView` ; secteur inconnu sans erreur ; édition d'un polygone existant (PUT avec le tracé modifié, pas de rechargement) ; nouveau polygone (dessin, PUT, rechargement, `ReFetchGymSpace`, carte recréée avec le contrôle replacé, ancienne carte détruite) ; destruction puis événements du bus sans erreur.
- `SprayWallMapEditor` : carte et options, tolérance de clic de `leaflet-editable` installée, image et limites ; conversion points → coordonnées ; couleurs (active, inactive, sélectionnée), classe CSS, pointillés des prises cachées ; sélection au clic, puis édition au second clic (activée après 150 ms, glisser coupé) ; mise à jour concurrente des prises : la prise éditée n'est pas réinitialisée, les autres oui (test validé en retirant cette protection : il échoue alors) ; enregistrement (PUT avec les points modifiés) ; annulation (retour aux points d'origine) ; ajout d'une prise (POST, tracé temporaire retiré, nouvelle prise affichée) ; prise sélectionnée supprimée → retirée et désélectionnée ; masque ; destruction ; aucune erreur Vue.

**Tests navigateur** (console ouverte) — test rapide OK le 06/12/2026 (prise cachée : voir le retour ci-dessus, cause API)
- [ ] P1 · Plan 2D d'un espace de salle : image, zoom +/−, bouton « vue d'ensemble » ; clic sur un secteur → filtre des voies et secteur mis en avant ; clic sur la carte avec une voie ouverte → la voie se ferme
- [ ] P1 · Admin : modifier le polygone d'un secteur existant, enregistrer ; dessiner le polygone d'un secteur qui n'en a pas → rechargement, le nouveau secteur apparaît
- [ ] P2 · Admin : couleur des secteurs (aperçu en direct) ; arrivée sur un espace avec `?sector=` dans l'URL → secteur mis en avant ; centrage sur un secteur depuis la liste
- [ ] P1 · Studio d'un spray wall (`/gyms/…/admins/spray-walls/…/studio`) : sélectionner une prise, l'éditer (second clic ou touche `e`), enregistrer (`Entrée`), annuler (`Échap`) ; ajouter une prise (`p`), enchaîner une seconde avec `p`
- [ ] P2 · Studio : main (glisser on/off), clic molette ou Ctrl + clic pour déplacer pendant l'édition, masque, prise cachée (pointillés), supprimer / réactiver une prise

#### 1.4.e — `LeafletMap` — fait le 06/12/2026

Composant utilisé par 14 parents : cartes des falaises, salles, topos, grimpeur·euses, « ma carte », pages département et ville, carte d'une zone, d'une chaîne de salles, d'un topo, cartes intégrées (`embed`), popup de localisation. Aucun parent n'accède à la carte interne : l'interface (props, événement de bus `fitMapOnGeoJsonBounds`) ne change pas.

**`vue2-leaflet-markercluster` relu** : `new MarkerClusterGroup(options)` ajouté à la carte, et les couches enfants (le GeoJSON) ajoutées au groupe (`addLayer` d'un `FeatureGroup` ajoute chacun de ses marqueurs). `leaflet.markercluster` s'appuie sur le `L` global posé par Leaflet, comme avant.

**Ce qui a changé**
- Carte créée dans un `div` (`.leaflet-map-container`, 100 %) avec les mêmes options (`zoomControl: false`, `worldCopyJump`, `scrollWheelZoom`) ; centre et zoom initiaux : props forcées sinon `localStorage`, comme avant ; événements `click`, `move`, `moveend`, `zoom` branchés par `map.on`.
- **`<client-only>` à la racine** : son contenu n'est affiché qu'après le `mounted` du composant. La carte est donc créée au rendu suivant (hook `updated`, protégé : une seule création). `LMap`, composant enfant, le faisait implicitement. Test validé en retirant ce hook : la carte n'est alors jamais créée.
- 3 contrôles Vue (sélecteur de fond, centrage sur ma position, légende) déplacés dans la carte par `addVueControl`, même ordre et mêmes coins ; zoom en haut à droite.
- Fond de carte : `switchTileLayer` (`maxZoom: 20`) ; la liste des fonds (différente selon la connexion) est inchangée.
- GeoJSON principal recréé à chaque nouveau `geoJsons` (remplace les clés `rerenderGeoJsonKey`), dans un `markerClusterGroup` (`disableClusteringAtZoom: 11`, `showCoverageOnHover: false`) ou directement sur la carte selon `clusteredMarker` (le filtre de falaises coupe le regroupement, comme avant).
- Éléments additionnels (barres rocheuses, approches, falaises d'un topo) : un seul `watch` profond sur « GeoJSON additionnel si zoom ≥ seuil » (remplace `v-if` + `rerenderAddGeoJsonKey`).
- Cercle, cercles des grimpeur·euses, marqueur « je suis là » (infobulle), marqueur de la carte magique, soleil (icône selon l'heure), rayon et parties ensoleillées des barres rocheuses : chacun suivi par un `watch` (création, déplacement, retrait). La condition d'affichage des parties ensoleillées est reprise telle quelle dans un computed.
- Hors de `data()` (non réactifs) : la carte, le centre initial (`L.latLng`), les 6 icônes Leaflet. `rerenderGeoJsonKey`, `rerenderAddGeoJsonKey` et le `map: null` inutilisé supprimés.
- CSS : la classe `.vue2leaflet-map` disparaît ; la règle de `LocalizationPopup.vue` (coins arrondis) vise maintenant `.leaflet-container`.

**Différence de comportement (mineure)** : avec `vue2-leaflet`, chaque changement de zoom renvoyait le zoom à la carte (`setZoom` sur la valeur qu'elle avait déjà), ce qui pouvait déclencher un `moveend` de plus et donc un appel supplémentaire à `getBoundsFeatures` (sans effet : les falaises déjà chargées sont ignorées). Ce n'est plus le cas.

**Observations (non corrigées)**
- `circleProperties.dashArray.toString()` plante si un parent ne fournit pas `dashArray` (les 2 parents actuels le fournissent). Repris tel quel.
- Libellés « Au dessus de » / « En dessous de » du filtre d'altitude écrits en dur en français (pas d'i18n).
- `showLayersSelector` (dans `data()`) n'est pas utilisé.
- La liste des fonds de carte est encore écrite en entier dans le composant (elle pourrait reprendre `BASE_LAYERS`) : laissée telle quelle pour limiter le risque.

**Test jsdom** (taille de carte simulée 800 × 600 et vrai `vue-client-only`) : carte simple non regroupée (création après `<client-only>`, objets hors de `data()`, zoom et centre, contrôles dans l'ordre et dans les bons coins, fond Esri `maxZoom` 20, GeoJSON remplacé par le parent, popup d'une falaise chargée depuis l'API puis lien « voir », zoom suivi sans mémorisation, clic sur la carte qui referme les contrôles, changement de fond, `setView` du centrage, `fitMapOnGeoJsonBounds`, marqueur « je suis là » qui apparaît, suit et disparaît, destruction) ; carte des falaises (position mémorisée et restaurée, `filterCallback` au montage, regroupement puis filtre qui le coupe et réinitialisation qui le rétablit, chargement des éléments additionnels au zoom 14 avec les ids des falaises visibles, barre rocheuse stylée, masquée sous le zoom 14, carte magique avec adresse, soleil : icône midi / nuit, rayon, partie ensoleillée de la barre à un moment de la journée, fermeture) ; cercle et cercles des grimpeur·euses (création, mise à jour, retrait) ; aucune erreur Vue. Les tests des sous-lots précédents repassent.

**Tests navigateur** (console ouverte) — test rapide OK le 06/12/2026
- [ ] P1 · Carte des falaises (`/maps/crags`) : marqueurs regroupés, popup d'une falaise et bouton « voir », filtres (le regroupement disparaît, réinitialiser le rétablit), position et zoom conservés après rechargement de la page
- [ ] P1 · Même carte au zoom 14 ou plus : barres rocheuses et approches des falaises visibles ; clic sur la carte → carte magique (adresse, recherche, ajout) ; soleil : curseur des heures, icône soleil / lever / coucher / nuit, rayon, parties ensoleillées des barres rocheuses
- [ ] P1 · Contrôles : zoom, fonds de carte (liste différente connecté·e / non connecté·e), centrage sur ma position (marqueur « je suis là » au survol), légende en bas à droite
- [ ] P2 · Carte des salles (filtre salles, style `indoor` des groupes), des topos (clic sur un topo → lignes vers ses falaises), des grimpeur·euses (cercles des zones)
- [ ] P2 · Pages ville (`/escalade-autour-de/…`, cercle en pointillés) et département (contours non cliquables) ; carte d'une zone, d'une chaîne de salles, d'un topo (coins arrondis)
- [ ] P3 · Popup de localisation (coins arrondis de la carte) ; cartes intégrées `/embed/crags/map` et `/embed/guide-books/map` (liens ouverts dans un nouvel onglet)

#### 1.4.f — Dépendances — fait le 06/12/2026

**Commandes** (npm uniquement, `package.json` et `package-lock.json` sauvegardés avant) :
```bash
npm install leaflet-editable@^1.3.0 leaflet.markercluster@^1.5.3
npm uninstall vue2-leaflet vue2-leaflet-editable vue2-leaflet-markercluster
```

**`package.json`** : ajout de `leaflet-editable` `^1.3.2` et `leaflet.markercluster` `^1.5.3` ; retrait de `vue2-leaflet`, `vue2-leaflet-editable`, `vue2-leaflet-markercluster`. Plus aucun import de `vue2-leaflet` dans le code (seulement des commentaires).

**Écarts à signaler**
- `leaflet-editable` : la version installée jusqu'ici (indirectement, par `vue2-leaflet-editable`) était la 1.3.0 ; `^1.3.0` a résolu la **1.3.2** (juillet 2025, correctifs). Tous les tests jsdom des cartes éditables repassent avec elle.
- **Lock aligné sur les `overrides` existants** : `package.json` contient déjà `overrides` (`consola` 3.2.3, `postcss` ^8.0.0, `vuex` ^3.6.2), mais le lock commité gardait 6 copies imbriquées plus anciennes : `consola` 2.15.3 sous `@nuxtjs/axios` et `@nuxtjs/auth-next`, `postcss` 7.0.39 et `picocolors` 0.2.1 sous `@types/autoprefixer` et `@vue/component-compiler-utils`. npm les a retirées : ces paquets utilisent maintenant les versions imposées par les `overrides`. Vérifié : `consola` 3.2.3 garde `withScope` (utilisé par `@nuxtjs/axios`), `auth-next` n'utilise pas `consola`, le build (qui compile les styles via `component-compiler-utils`) passe, `npm ls --all` ne signale rien. `@types/leaflet` et `@types/geojson` (dépendances de `vue2-leaflet`) sont partis aussi.
- `npm install` signale des vulnérabilités (`npm audit`) : déjà présentes, non traitées ici.

**`nuxt.config.js`** : `build.transpile: ['leaflet-editable']` **conservé** : `leaflet-editable` 1.3.x est publié en ES2015+ (fonctions fléchées), il doit rester transpilé pour les navigateurs ciblés. `leaflet.markercluster` est en ES5, rien à ajouter.

**Vérifications** : les 7 tests jsdom des cartes repassent, lint (0 erreur), build de production OK.

**Tests navigateur** (rapides, après `npm install` sur le poste)
- [ ] P1 · Une carte de chaque type : carte des falaises (regroupement, popup), édition de carte d'une falaise (dessin d'une ligne), plan d'un espace de salle, studio d'un spray wall (édition d'une prise)
- [ ] P2 · Console sans erreur au chargement de ces pages, en navigation interne et après F5 (rendu serveur)

### Lot 1.5 — `vue-lazy-hydration` : reporté en phase 2

Décision du 06/12/2026 : ne pas le retirer sous Nuxt 2. Il diffère l'hydratation du menu, du pied de page et du bas des pages falaise et ville (pages à fort trafic et SEO). Le retirer maintenant alourdirait ces pages en production jusqu'à la bascule, sans rien préparer : son remplaçant Nuxt 4 (hydratation différée native, attributs `hydrate-on-visible`, `hydrate-on-interaction`, `hydrate-never` posés sur un composant `Lazy…`) n'existe pas en Nuxt 2. La dépendance sera retirée avec la phase 2.

Correspondance à appliquer en phase 2 :

| Fichier | Usage actuel | Nuxt 4 |
|---|---|---|
| `layouts/default.vue` | `<lazy-hydrate never :trigger-hydration="drawer">` autour de `<app-drawer>` | `<LazyAppDrawer :hydrate-when="drawer" />` |
| `components/layouts/AppDrawerPartial/AppToolBar.vue` | `on-interaction` autour de `<app-bar-profil>` | `<LazyAppBarProfil hydrate-on-interaction />` |
| `components/layouts/AppFooter.vue` | `when-visible` autour de `<footer-lazy>` | `<LazyFooterLazy hydrate-on-visible />` |
| `pages/crags/_cragId/_cragName/index.vue` | 6 blocs `when-visible` (croix, topos/grimpeur·euses autour, articles, chiffres, commentaires, versions) | `hydrate-on-visible` sur le composant principal de chaque bloc |
| `pages/escalade-autour-de/_townName/index.vue` | 3 blocs `when-visible` | idem |

Attention : `<lazy-hydrate>` enveloppe parfois des `v-row` / `v-col` entiers ; en Nuxt 4, l'attribut se pose sur un composant, pas sur un bloc de template (extraire un composant si besoin).

### Lot 1.6 — variables d'environnement centralisées (`AppEnv`)

**Ce qui a changé**

- Nouveau module `services/app-env/AppEnv.js` : objet figé `AppEnv` (`appUrl`, `apiUrl`, `apiAccessToken`, `cableUrl`, `maintenance` (booléen), `mapboxToken`, `mapboxTerrainStyle`, `mapboxSatelliteStyle`).
- 129 `process.env.VUE_APP_*` remplacés dans 103 fichiers (112 `VUE_APP_OBLYK_APP_URL`, surtout dans les `head()` pour `og:url` / `og:image`), avec ajout de l'import après le dernier `import` du script. Il ne reste plus de `process.env` dans le code de l'application ; `nuxt.config.js` (exécuté par Node) garde les siens.
- `AGENTS.md` : la règle « lire les variables par `AppEnv` » remplace « lire par `process.env` ».

**Comportement identique** : les valeurs restent fixées au build (Nuxt 2 remplace `process.env.VUE_APP_*` via le `DefinePlugin` de webpack, quel que soit le fichier). Vérifié dans le build : les URL du `.env` sont bien inscrites dans les bundles, `maintenance` vaut `false`, et aucun `process.env.VUE_APP_` ne reste (hors commentaire).

**Pour la phase 2** : seul `AppEnv.js` est à adapter. Deux options :
1. garder des valeurs fixées au build : `vite.define` dans `nuxt.config` (remplacement de `process.env.VUE_APP_*`), sans rien changer d'autre ;
2. passer en `runtimeConfig.public` (valeurs modifiables au démarrage par `NUXT_PUBLIC_*`, sans rebuild) : `AppEnv` devient alors une fonction ou un plugin, car `useRuntimeConfig()` ne s'appelle que dans le contexte Nuxt.

Variables non lues par le code de l'application (seulement `nuxt.config.js`) : `VUE_APP_OBLYK_APP_PORT/HOST`, `VUE_APP_BUILD_MODERN`, `VUE_APP_MATOMO_*`, `VUE_APP_SENTRY_*`, `VUE_APP_OBLYK_APP_STAGING`. **Anomalie** : `VUE_APP_EXHIBITION_GYM` est dans `.env.example` mais lue nulle part.

**Tests navigateur**

- [ ] P1 · Une page quelconque se charge (URL de l'API, jeton d'accès) ; connexion
- [ ] P2 · Messagerie : réception d'un message en temps réel (URL du cable)
- [ ] P2 · Cartes : fonds « relief » et « satellite » Mapbox (carte générale, formulaire de lieu, édition de la carte d'une falaise)
- [ ] P3 · Code source d'une page falaise (F5) : `og:url` et `og:image` pointent vers la bonne URL

### Lot 1.7 — `OblykApi` : `CancelToken` → `AbortController`

**Ce qui a changé** : `services/oblyk-api/OblykApi.js` uniquement. Une requête `cancelable: true` reçoit un `signal` d'`AbortController` ; `cancelApiRequest()` appelle `abort()`. Les 14 composants de recherche qui utilisent `cancelApiRequest()` ne changent pas.

**Piège vérifié** : `@nuxtjs/axios` embarque son propre axios 0.21.4, qui ne gère pas `signal`. Mais son plugin est copié dans `.nuxt/axios.js` et y résout l'axios de la racine (0.26.1, qui le gère) : vérifié par la résolution de modules depuis `.nuxt/`.

**Comportement identique** : avec axios 0.26.1, une requête annulée par `signal` est rejetée avec le même objet `Cancel` (`axios.isCancel(err)` vrai, `err.response` indéfini) qu'avec `CancelToken`, donc les `catch` existants (`if (err.response !== undefined)`) n'affichent toujours pas d'alerte pour une recherche annulée. Testé en Node avec la vraie classe `OblykApi` et un serveur local lent : la recherche annulée est rejetée en `Cancel`, la suivante aboutit, `cancelApiRequest()` sans requête en cours ne plante pas, les requêtes non annulables ne sont pas affectées.

**Tests navigateur**

- [ ] P2 · Taper vite dans une recherche (falaises, salles, grimpeur·euses, recherche globale outdoor/indoor/communauté) : onglet Réseau → les requêtes intermédiaires sont « annulées », seuls les derniers résultats s'affichent, aucune alerte d'erreur
- [ ] P3 · Ajout d'une zone sur une falaise (`AddAreaOnCragForm`, requête annulable sans annulation)

### Lot 1.8 — déclaration des `emits`

**Constat** : en dehors du bus, le projet n'émet presque aucun événement de composant : uniquement les 78 `update:modelValue` du lot 1.2 et 4 `input` (`ClimbingStyleBtn`, `OpenerBtn`, `OutdoorSearchField`). Aucun `.native` dans le code.

**Ce qui a changé** : `emits: [...]` ajouté juste après `props` (ordre attendu par `vue/order-in-components`) dans les 73 composants qui émettent. Vue 2.7 ignore cette option ; en Vue 3, elle empêche qu'un écouteur `@input` soit aussi posé sur l'élément racine (sinon `OutdoorSearchField` recevrait les événements natifs de son champ texte).

**Vérification** : la règle `vue/require-explicit-emits` (non activée dans le projet) lancée ponctuellement sur `components/`, `pages/` et `layouts/` : 82 événements non déclarés avant, **0 après**. Commande pour revérifier :

```bash
npx eslint --ext .vue,.js --no-eslintrc --parser vue-eslint-parser \
  --parser-options '{"parser":"@babel/eslint-parser","requireConfigFile":false,"ecmaVersion":2022,"sourceType":"module","babelOptions":{"configFile":false,"babelrc":false}}' \
  --plugin vue --rule 'vue/require-explicit-emits: error' components pages layouts
```

Pour la phase 2 : activer cette règle dans la configuration ESLint pour que tout nouvel `$emit` soit déclaré.

**Tests navigateur** : aucun impact attendu en Vue 2 (option ignorée) ; le test rapide des formulaires suffit.

### Lot 1.9 — préparation issue de la phase 0

Fait le 06/12/2026 (demande de l'utilisateur·ice après le bilan de la phase 0). Fichiers de l'app Nuxt 2, modifiés sur la branche `poc/nuxt4` (même commit que `devel/upgrade-nuxt` : les modifications suivent un `git switch`).

- **`require('luxon')` → `import { DateTime } from 'luxon'`** dans `mixins/DateHelpers.js`, `components/contests/ContestMyStep.vue`, `components/contests/ContestJudgeStep.vue` (import replacé dans l'ordre attendu par ESLint). Il n'y a plus aucun `require(` dans le code de l'app. Corrige l'anomalie bloquante de la 0.d : le serveur dev du PoC sert maintenant `DateHelpers.js` avec un `import` (vérifié).
- **Commentaire `<!-- Gym space -->` en tête de `<template>`** dans `pages/gyms/_gymId/_gymName/spaces/_gymSpaceId/_gymSpaceName/index.vue` : déplacé avant `<template>` (racine unique en Vue 3 dev).
- **`.sync` non traité** : le chiffre du bilan (13 / 7 fichiers) comptait les mots « synchronise » et `syncLikes`. Il n'y a que 2 `.sync`, tous `:return-value.sync` sur un `v-menu` (`DatePickerInput`, `DateOfBirthInput`). Cette prop disparaît en Vuetify 4 : ces sélecteurs de date seront réécrits en phase 2.

**Vérifié** : lint des fichiers modifiés OK ; `npm run lint` sans erreur hors `poc-nuxt4/` (les 33 erreurs restantes sont dans le PoC, non suivi par git : ne pas le commiter tel quel, la CI échouerait) ; `npm run build` Nuxt 2 OK.

**Tests navigateur (Nuxt 2, `npm run dev` à la racine, port 4500)**
- [ ] P1 · Compétition : page « mon étape » d'un·e participant·e et page juge : dates et compte à rebours affichés comme avant
- [ ] P1 · Une page qui affiche des dates (fil d'actualité, ascensions) : dates formatées comme avant
- [ ] P2 · Espace d'une salle (`/gyms/…/spaces/…`) : affichage inchangé
- [ ] P2 · PoC (4501) : la carte `/maps/crags` se charge maintenant en dev (tests de la 0.d)

## Journal

- 06/12/2026 : analyse et plan validés ; lot 1.1 codé (lint et build de production OK en Node 24.16.0).
- 06/12/2026 : test navigateur rapide du lot 1.1 OK ; anomalies du bus corrigées ; lot 1.2 codé (lint et build OK).
- 06/12/2026 : test navigateur rapide du lot 1.2 OK ; lot 1.3 codé (lint et build OK, rendu des messages `lang/` identique).
- 06/12/2026 : test rapide du lot 1.3 OK ; lot 1.5 reporté en phase 2 ; lots 1.7 et 1.8 codés (lint et build OK).
- 06/12/2026 : test rapide des lots 1.7 et 1.8 OK ; lot 1.6 codé (lint et build OK).
- 06/12/2026 : test rapide du lot 1.6 OK ; inventaire et plan du lot 1.4 ; accord pour les dépendances Leaflet ; sous-lot 1.4.a codé (lint, build, test jsdom OK).
- 06/12/2026 : test rapide du 1.4.a OK ; sous-lot 1.4.b codé (lint, build, test jsdom OK).
- 06/12/2026 : test rapide du 1.4.b OK ; sous-lot 1.4.c codé (lint, build, tests jsdom OK).
- 06/12/2026 : test rapide du 1.4.c OK ; sous-lot 1.4.d codé (lint, build, tests jsdom OK).
- 06/12/2026 : test rapide du 1.4.d OK (prise cachée : cause API, branche `devel/spray-wall-improvment` non fusionnée) ; sous-lot 1.4.e codé (lint, build, tests jsdom OK).
- 06/12/2026 : test rapide du 1.4.e OK ; sous-lot 1.4.f fait (dépendances Leaflet, lock aligné sur les `overrides`, lint, build, tests jsdom OK).
- 06/12/2026 : test rapide du 1.4.f OK, phase 1 terminée (commit `3fac99f2`). Phase 0 lancée sur la branche `poc/nuxt4` (Vuetify 4, dossier `poc-nuxt4/`) ; étape 0.a faite (build et rendu serveur vérifiés).
- 06/12/2026 : test rapide de la 0.a OK ; étape 0.b faite (connexion, Pinia, middlewares ; build et redirections serveur vérifiés).
- 06/12/2026 : test navigateur de la 0.b OK (connexion, rafraîchissement du jeton, déconnexion, middlewares, session partagée avec Nuxt 2).
- 06/12/2026 : étape 0.c faite (layout, page falaise, concern → composable, hydratation différée native, persistance Pinia ; build et rendu serveur vérifiés).
- 06/12/2026 : test rapide de la 0.c OK ; étape 0.d faite (LeafletMap et /maps/crags en Vue 3 ; build et rendu serveur vérifiés).
- 06/12/2026 : test navigateur de la 0.d : erreur « require is not defined » (require('luxon') dans mixins/DateHelpers.js) ; documentée, non corrigée (décision de l'utilisateur·ice).
- 06/12/2026 : bilan de la phase 0 rédigé (conclusion : faisable ; volume à convertir chiffré ; risques et anomalies ouvertes ; proposition pour la phase 2).
- 06/12/2026 : lot 1.9 fait (require('luxon') → import, commentaire de template) ; lint + build Nuxt 2 OK. Correction du chiffre `.sync` du bilan (2 et non 13).
- 06/12/2026 : test rapide du lot 1.9 OK ; demande de lancement de la phase 2.
- 06/12/2026 : phase 2 lancée (branche `devel/nuxt4`) ; lot 2.1 (socle) fait : dépendances Nuxt 4 installées (lock régénéré), configuration, plugins, stores Pinia, middlewares ; build OK, robots.txt OK en dev et en production, pages en 500 attendu (`$store` du layout) ; lint : 226 erreurs à résorber dans les lots suivants.
- 06/12/2026 : test rapide du lot 2.1 OK ; lot 2.2 (routage, layouts, page d'erreur) fait : 101 pages renommées, options → `definePageMeta`, défilement porté, layouts sur Pinia, correctifs i18n (HTML et `@` dans les messages) ; build OK sans avertissement de route, 404 / redirections vérifiées en dev et en production ; pages en 500 jusqu'au lot 2.3.
- 06/12/2026 : test rapide du lot 2.2 OK ; lot 2.3 (conversions Vue 3 par script) fait : 339 fichiers, `$store` → Pinia, `$tc`, `$vuetify`, composants asynchrones, `v-html` sur composants ; bug `OblykApi(…, this.$store)` corrigé (page ville) ; build OK, lint 75 erreurs ; 59 pages sans paramètre rendues (200), 4 en 500 (`$fetchState`, lot 2.4).
- 06/12/2026 : test rapide du lot 2.3 OK ; lot 2.4 (concerns `fetch()` → composables) fait : `useApiResource`, 24 concerns, 117 pages, hydratation différée remise (falaise, ville) ; bug de la page de modification d'une croix en falaise corrigé (signalé) ; build OK ; 72 formes de routes parcourues en 200 avec l'API locale.
- 06/12/2026 : test du lot 2.4 : nombreuses erreurs signalées ; reproduites avec Chrome headless (72 pages) ; corrigés : canaux ActionCable des layouts (bug actioncable-vue), environnement calculé côté serveur (hydratation), `v-intersect` (signature Vuetify 4), `<client-only>` racine de `LeafletMap` ; restent les graphiques (2.6) et les tableaux (2.5).
- 07/12/2026 : lot 2.4 commité (`472fb983`) ; lot 2.4 bis fait : structure Nuxt 4 (`app/`, `public/`, `i18n/locales/`) par `git mv` seul ; lint identique (57), build OK, 76 pages vérifiées dans Chrome headless sans nouvelle erreur.
- 07/12/2026 : test du lot 2.4 bis : `/` en 500 une fois connecté·e (store lu dans `beforeCreate`, bug du lot 2.3) ; corrigé dans `app/pages/index.vue`.
- 07/12/2026 : graphiques migrés vers vue-chartjs 5 / Chart.js 4 (avancé du lot 2.6) : 3 enveloppes, enregistrement des éléments, options de 14 composants ; défauts Chart.js 2 des courbes conservés ; 2 anomalies signalées (`tension`, `animations`) ; build OK, page département vérifiée dans Chrome headless.
- 07/12/2026 : `/maps/crags` : DataCloneError (`structuredClone` d'un Proxy réactif) corrigée dans `LeafletMap.vue` et `ContestRankerParticipant.vue` (`toRaw`).
- 07/12/2026 : lot 2.5 (Vuetify 4) codé : plugin `eslint-plugin-vuetify` puis scripts et corrections à la main (709 fichiers) ; build OK, lint 54 erreurs (antérieures) ; production : 76 pages sans erreur dans Chrome headless ; anomalies signalées (boutons OK des sélecteurs de date, `GymSmallCard`, `bg-green-darken-5`, `text-color`). Arrêt avant l'analyse du parcours en dev et les tests connecté·e.
- 07/12/2026 : lot 2.6 (bibliothèques tierces) codé : localforage, Matomo, PWA (`@vite-pwa/nuxt`), Sentry (`@sentry/nuxt`), CSS de vue-cropper ; ActionCable, graphiques et robots déjà faits ; build OK, production : pages, `sw.js`, manifeste, `robots.txt` en 200 ; pas de test navigateur. Lot 2.5 toujours en attente (analyse du parcours en dev, tests connecté·e, revue visuelle).
- 07/12/2026 : lot 2.7 (finitions) codé : lint à 0 erreur (config ajustée, 6 `|| {}` et `v-once` inutiles retirés), Capistrano (`.output/public/_nuxt`), PM2 en `.cjs`, `AGENTS.md` mis à jour ; build et production OK. Reste : déploiement serveur (systemd, nginx), lot 2.5 (analyse du parcours en dev, tests connecté·e) et tests navigateur des lots 2.6 / 2.7.
- 07/12/2026 : parcours Chrome en dev du lot 2.5 (303 routes, sans compte) analysé : restes relevés (steppers, `v-list-item-action`, `v-slide-item`, `v-skeleton-loader type="list"`, hydratation de `GymSpaceSelector`) ; le reste est du bruit de dev ou dû aux identifiants factices. Corrections non faites.
- 07/12/2026 : lot 2.5, 3 restes du parcours Chrome corrigés (steppers, `v-slide-item`, `v-list-item-action`, skeletons, hydratation de `GymSpaceSelector`) + 3 avatars de liste remis à gauche (erreur du lot 2.5) ; lint 0 erreur, build OK, parcours refait sans nouveau message.
- 07/12/2026 : erreur signalée en test (`DownToCloseDialog`, `overlay.$el.querySelector`) corrigée avec `contentEl` ; vérifié dans Chrome.
- 07/12/2026 : erreur 3D signalée en test (Proxy sur objets Three.js) corrigée avec `markRaw` dans les 6 composants 3D ; vérifié dans Chrome (espace 3D sans erreur), éditeurs non testés.
- 07/12/2026 : avertissement Vue `::v-deep` (combinateur déprécié) dans `GymSpaceSelector.vue` : les 2 seuls usages du projet passés en `:deep(...)` (le lot 2.1 en annonçait « lot 2.5 » ; aucun autre `::v-deep`, `/deep/` ou `>>>` dans `app/`).
- 07/12/2026 : avertissement Vue « `<tr>` cannot be child of `<table>` » : `versions/[versionType]/[versionId]/changes.vue` (seul fichier concerné, contrôle par script sur tous les `<table>` de `app/`) : lignes enveloppées dans un `<tbody>`, rendu inchangé.
- 07/12/2026 : lot 2.5, revue des styles : classes de typographie Material 3 (53 usages), sélecteurs `.theme--*` oubliés dans `main.scss`, sélecteurs internes de Vuetify 2 remplacés ou supprimés ; lint 0 erreur, pages sans écart d'hydratation. Reste pour le lot 2.5 : tes tests connecté·e et le contrôle visuel.
- 07/12/2026 : environnement (couleurs) en retard d'une navigation corrigé dans `layouts/default.vue` (`$route` → `$router.currentRoute`).
- 07/12/2026 : police Roboto non appliquée au texte (Vuetify 4 ne la pose plus sur `.v-application`) : règle `body` ajoutée dans `main.scss`.
- 07/12/2026 : menu latéral jusqu'en haut de la page (`:order="-1"` sur le `v-navigation-drawer` du layout par défaut).
- 07/12/2026 : taille du texte à 16 px rétablie (règle `body { font-size: 14pt }` de la page d'impression des étiquettes déplacée sur `.labels-document`).
- 07/12/2026 : erreur de compilation CSS (`Unclosed string`) introduite par mon correctif précédent : commentaire `//` avec apostrophes dans le `<style>` de `print.vue`, remplacé par un commentaire `/* */` sans apostrophe ; page rendue en 200, texte à 16 px.
- 07/12/2026 : reset des marges des blocs de texte repris de Vuetify 2 dans `main.scss` (paragraphe de l'en-tête du menu trop espacé).
- 07/12/2026 : avatar des lignes de voies de falaise remis à gauche du titre (`#prepend` dans 3 composants `CragRoute*`).
- 07/12/2026 : bordure fine des boutons `outlined` sans couleur rétablie (`main.scss`) ; texte blanc sur les photos (`text-white` sur 28 `v-img` à fournisseur de thème sombre, erreur du lot 2.5).
- 07/12/2026 : parcours Chrome connecté·e (compte de test) sur 107 pages sans paramètre : 2 anomalies Nuxt 2 corrigées (`watch` mal formé, prop `user` inutile).
- 07/12/2026 : parcours interactif connecté·e (voie en salle, liste de voies, nouvelle croix, messagerie, croix en salle, paramètres, menu) : seul avertissement réel = `fullColors` (corrigé, anomalie héritée de Nuxt 2).
- 07/12/2026 : parcours des 31 pages d'administration de la salle 663 : 3 pages corrigées (`v-once` en Vue 3, `v-chip` dans un `<p>`).
- 07/12/2026 : `components/searches/GlobalSearchDialog.vue` supprimé (fichier mort hérité de Nuxt 2, importait `GlobalSearch` qui n'existe pas, référencé nulle part ; il faisait apparaître une erreur dans le panneau d'erreurs Nuxt dès qu'il était compilé).
- 07/12/2026 : parcours des pages d'administration avec identifiants (salle 663) : slots `item.raw` de Vuetify 4, `created` → `mounted` dans `GymLabelTemplateConcern`, gardes dans `ContestParticipantsStatistics` et `Sparkbar`.
- 07/12/2026 : fils d'Ariane Vuetify 4 (`title`/`disabled`) dans 39 fichiers + remplissage Vuetify 2 ; ouvreur·ses et spray walls : seuls les formulaires de création sont testables avec ce compte.
- 07/12/2026 : compte de test ajouté à la salle 3 (Lyon Gerland) : 20 pages d'administration (spray wall 1 : fiche, modification, studio ; concours 296 et ses 8 sous-pages ; membre 203 ; étiquette 31 ; statistiques, tableaux, vidéos, commentaires) sans erreur ni avertissement. Studio du spray wall : carte Leaflet avec les 209 prises, sélection d'une prise par clic, barre d'outils, aucune erreur console. Salle 3 sans ouvreur·se : modification d'un·e ouvreur·se toujours non testée.
- 07/12/2026 : retours sur le menu de gauche et le démarrage, corrigés :
  - **Toast « … ajouté à votre publication » à chaque démarrage** : le plugin de persistance restaurait le store `appSnackbarPusher` (message et `pushKey`) depuis `localStorage` ; la restauration changeait `pushKey` et rejouait le dernier toast. Ce store n'est plus persisté (`NOT_PERSISTED` dans `05.persisted-state.client.js`).
  - **Logos des salles coupés** (« Mes salles ») : Vuetify 2 donnait aux `<img>` d'un `v-avatar` la taille de l'avatar, pas Vuetify 4 ; règle `.v-avatar > img { width/height: inherit }` dans `main.scss` (valable pour tous les avatars).
  - **Titres de section collés à gauche** : seul « Mon espace » (dans un `v-list nav`) était décalé ; `padding-left: 16px` sur les autres titres hors `v-list`.
  - **Bouton (+) de « Enrichir Oblyk »** : le texte du sous-titre est dans un `span` (le `v-spacer` ne poussait plus le bouton) → `span` en flex pleine largeur ; et `location="right"` retiré du bouton : sur Vuetify 4 il décale le bouton (`position: relative` avec un `inset`).
  - **`location="left|right"` sur 18 `v-btn` de l'application** : reste de `left`/`right` de Vuetify 2, sans effet sans `absolute`/`fixed`, mais qui décale les boutons en Vuetify 4. Retirés partout (aucun cas avec `absolute` ou `fixed`). Vos boutons du fil d'Ariane de retour, du tableau de voies, des filtres de `crags/search`, etc. changent donc très légèrement de position : à regarder.
  - **Icônes du menu** : Vuetify 4 applique une opacité de 0,6 (0,7 en sombre) aux icônes de début d'élément ; elles sont maintenant à 100 % (noir en clair, blanc en sombre). La couleur d'environnement de l'élément actif (vert / violet / turquoise) est conservée, comme en Nuxt 2. Les chevrons des groupes restent atténués.
- 07/12/2026 : fonction de localisation (bouton marqueur de la barre d'outils du menu) revue et testée dans Chrome (permission accordée avec position simulée, refusée, rechargement) : activation, carte Leaflet avec le point, persistance après rechargement et désactivation fonctionnent. Corrigé :
  - `deactivateLocation` (store `geolocation`) remettait `latitude` à null deux fois et jamais `longitude` (faute de frappe de Nuxt 2, qui était notée comme anomalie reprise telle quelle) : `longitude` remise à null aussi.
  - `layouts/default.vue` : un seul suivi `watchPosition` à la fois (l'état restauré après le montage et le `mounted` pouvaient en lancer deux) ; `watchLocationId` remis à null à l'arrêt.
  - `LocalizationPopup` : l'interrupteur suit l'état du store (si le navigateur refuse la permission, l'interrupteur repasse sur « désactivée » ; avant il restait activé).
  - **Couleur par défaut des contrôles de sélection** : Vuetify 2 les mettait en `primary`, Vuetify 4 en gris. `defaults` ajoutés dans `nuxt.config.ts` (`VSwitch`, `VCheckbox`, `VCheckboxBtn`, `VRadio`, `VSlider`, `VRangeSlider` : `color: 'primary'`). Touche tous les interrupteurs, cases et curseurs de l'application : à regarder.
- 07/12/2026 : point d'étape écrit en tête du fichier (« Point d'étape du 07/12/2026 »).
- 09/12/2026 : constaté que le travail est commité (`3adf04f3`, arbre de travail propre). `npm run lint` (0 erreur, 2 avertissements inchangés) et `npm run build` (OK, 2 min 13 s) relancés en Node 24.16.0. Avertissements du build, non bloquants : `types: 'legacy'` de `@nuxtjs/i18n` déprécié (attendu), Sentry sans jeton d'authentification (pas de release ni d'envoi des source maps en local), `@import` Sass déprécié, `css.devSourcemap` déprécié (→ `dev.sourcemap.css`), avertissement de dépréciation de Vite PWA, morceaux JS au-delà de la limite de taille de Vite. Point d'étape mis à jour.
- 09/12/2026 : revue des hooks `created ()` de `app/` (44, et non 43) :
  - **25 sans risque, inchangés** : 14 pages `pushHubs` (la page parente n'affiche `<nuxt-page>` qu'après le chargement ; le layout vide les hubs côté client avant) ; 8 initialisations (plugin `04.options-head.js`, `DownToCloseDialog`, 4 composants Leaflet, 2 layouts gardés par `import.meta.client`) ; 3 icônes d'ascension (`findAscentInLogBook` est synchrone, calculé depuis les props).
  - **19 appels API sans `await` passés en `mounted`** (même défaut que `GymLabelTemplateConcern` : appel inutile à chaque rendu serveur, écart d'hydratation possible si la réponse arrive avant la fin du rendu ; comportement hérité de Nuxt 2) : 11 concerns (`GymSpaceGroup`, `Author`, `Link`, `GymSector`, `GymOpener`, `PlaceOfSale`, `GymRoute`, `Comment`, `Conversation`, `Video`, `Alert`), `glossary.vue`, `guide-book-papers/recommended.vue` et `new-versions.vue`, `GuideBookStoreHeader`, `GymAdminOpenersFigures`, `GymAdminTeamFigures`, `GymAdminContestFigures`, `GymAdminSprayWallFigures`. Dans ce dernier, `loadingSprayWalls` est initialisé selon l'offre (`gym.plan !== 'free'`) pour qu'une salle gratuite n'affiche pas de squelette au rendu serveur. Pas de perte de référencement : ces contenus n'étaient pas dans le HTML serveur (vérifié sur `/glossary`, 5 rendus).
  - Vérifié : lint des 19 fichiers OK ; rendu serveur en dev : `/glossary`, `/comments/1`, `/videos/1` en 200, pages réservées aux comptes connectés en 302 (attendu) ; Chrome headless : `/glossary` charge les mots après le montage, sans erreur ni avertissement. **Non vérifié** : build complet, pages connectées (modifications, tableau de bord d'administration de salle).
  - **Anomalies relevées, non corrigées (données, sans lien avec le changement)** : `/videos/1` plante (`reading 'slug_name'`) car l'API ne renvoie pas de `creator` pour cette vidéo et la page lit `video.creator.slug_name` sans garde ; `/comments/1` plante (`reading 'attached'`) car l'API ne renvoie pas d'auteur·ice pour ce commentaire. Probablement des comptes supprimés. Par ailleurs `videos/[videoId]/index.vue:47` reconstruit le lien `/climbers/${slug_name}` au lieu d'utiliser l'`app_path` de l'API (contraire à `AGENTS.md`).
- 09/12/2026 : revue des props Vuetify 2 restantes. Méthode : liste réelle des props des 195 composants de Vuetify 4.3.6 (`dist/vuetify.esm.js`) comparée, par analyse des templates (`@vue/compiler-sfc`), aux attributs passés à chaque composant `v-*` de `app/` ; plus un relevé des attributs booléens sans valeur dont le sens aurait pu changer.
  - **Valides en Vuetify 4, sens équivalent** : `tile` (`v-avatar`, `v-btn`), `start` / `end`, `rounded`, `flat`, `link`, `border`, `icon`. Plus aucun `small`, `outlined`, `dense`, `dark`, `left`, `right` ; aucun composant inconnu de Vuetify 4.
  - **Corrigé, `OverlayForm.vue`** (voile d'envoi, utilisé dans 10 fichiers dont `SubmitForm`) : `absolute` → `contained` + `persistent` + `class="align-center justify-center"` (version de la preuve de concept 0.b). Avec `absolute` seul, Vuetify 4 déplace le voile dans `body` et son fond est en `position: fixed` (toute la fenêtre). Vérifié dans Chrome headless (connexion ralentie) : voile rendu dans `.submit-form-area`, couvre le premier conteneur positionné (`.v-application__wrap` sur `/sign-in`, en `position: relative` en Vuetify 2 comme en 4, donc même étendue qu'en Nuxt 2 ; une carte ou une fenêtre dans les autres formulaires), défilement non bloqué. À regarder : spinner centré dans un formulaire en fenêtre ou en carte.
  - **Corrigé, `v-model` → `:active`** sur 6 éléments (en Vuetify 2, `v-model` d'un `v-btn` / `v-list-item` réglait l'état actif `input-value` ; en Vuetify 4 la prop n'existe plus, l'attribut `modelvalue` finissait dans le DOM et l'état actif n'était plus affiché) : `GymRouteListItem.vue` (voie sélectionnée), `CommentCard.vue` (bouton « Répondre »), `SprayWallMapEditor.vue` (4 boutons : ajout, modification, déplacement, masque). Vérifié dans Chrome headless (salle 3, espace 277) : la voie cliquée prend `v-list-item--active`, plus d'attribut `modelvalue`. **Non testés** : « Répondre » (compte connecté) et l'éditeur de spray wall (administrateur·ice de la salle).
  - **Laissés, sans effet** : `enctype` sur 19 `v-form` (attribut natif reporté sur `<form>`), `number` sur 5 `v-text-field` de `GymSectorsEditTable.vue` et `rows` sur un `v-text-field` de `CommentCard.vue` (props inexistantes déjà en Vuetify 2).
  - Lint complet : 0 erreur, 2 avertissements (inchangés).
- 09/12/2026 : `ascents/outdoor/new.vue`, 2 corrections (défauts déjà présents sur `master` en Nuxt 2, sans lien avec la migration) :
  - **Ligne 368, plantage** : `this.$refs.cragRouteList.$el.scrollIntoView(...)` alors que le ref est posé sur une `<div>` (élément du DOM, sans `$el`) → `TypeError` 500 ms après le chargement de la falaise quand on arrive avec `?crag_id=…`, sans défilement vers la liste des voies. Deuxième cas : avec `crag_id` et `crag_route_id`, si la voie arrive avant la falaise, la `div` est retirée (`v-if="!cragRoute"`) et le ref vaut `null`. Corrigé en `this.$refs.cragRouteList?.scrollIntoView(...)`. La ligne 383 (`ascentCragRouteForm.$el`, ref sur un `v-sheet` à racine unique) est correcte. Contrôle par script de tous les `.vue` de `app/` : c'était le seul ref sur un élément natif lu avec `.$el`.
  - **Ligne 314, chemin reconstruit** (contraire à `AGENTS.md`) : `` `/crags/${crag.id}/${crag.slug_name}/routes/new?…` `` → `` `${crag.app_path}/routes/new?…` ``. Vérifié dans oblyk-api que les trois sources de `crag` exposent `app_path` : `/public/crags/:id` (`detail_to_json` → `summary_to_json`), `/public/crags/search` (`CragSerializer`), falaises suivies (`CragSmallCard` l'utilise déjà).
  - Vérifié : lint OK ; Chrome headless connecté·e (compte de test), `/ascents/outdoor/new?crag_id=1` : la page défile jusqu'à la liste (248 px), aucune erreur, lien d'ajout de voie `/crags/1/montiroche/routes/new?redirect_to=…` identique à l'ancien. Non testé : le cas `crag_id` + `crag_route_id`.
- 09/12/2026 : `display.mobile` au rendu serveur, **analysé, non modifié** (pas une régression) :
  - **Mécanisme** : avec `ssr`, Vuetify 4 rend côté serveur avec une largeur de 0 (`display.mobile` = `true`) ; côté client, il garde ces valeurs pendant l'hydratation et ne lit la vraie largeur qu'après (`display.update()` dans `framework.js`). Donc pas d'écart d'hydratation (d'où l'absence d'avertissement dans les tests), mais un saut de mise en page sur ordinateur.
  - **Mesuré** (Chrome headless, 1440 px, `/`, falaise 1, salle 3) : rendu serveur avec le menu de gauche masqué (`v-navigation-drawer--temporary --mobile`) et `v-main` sans marge ; après l'hydratation, le menu s'ouvre (le `v-navigation-drawer` passe à `isActive` quand il cesse d'être `temporary`) et le contenu se décale de 300 px. Le même mécanisme touche les 65 usages de `$vuetify.display.mobile` dans `app/`.
  - **Production Nuxt 2 (oblyk.org, `/` et falaise 1, même mesure)** : même rendu serveur (`v-navigation-drawer--is-mobile`, menu masqué) et même décalage de 300 px après le chargement. Comportement équivalent : reporté après la migration.
  - **Pistes pour plus tard** :
    1. (recommandée) plugin branché sur le hook `vuetify:before-create` (déjà appelé par `vuetify-nuxt-module`) qui pose `vuetifyOptions.ssr = { clientWidth: mobile ? 400 : 1440 }` selon le user-agent de la requête : sans dépendance, tous navigateurs ; une erreur de devinette (tablette) reproduit le saut actuel, sans écart d'hydratation. À vérifier : aucun cache HTTP ne doit servir les pages sans tenir compte du user-agent (rien dans `config/`, configuration nginx du serveur non vue) ;
    2. option `ssrClientHints.viewportSize` du module : seulement Chrome / Edge / Opera récents, largeur connue à partir de la deuxième requête (sauf `reloadOnFirstRequest`, qui recharge la première visite), en-têtes `Accept-CH` / `Vary` ajoutés ;
    3. rendu serveur en mode ordinateur par défaut : le saut passe alors sur mobile ; à décider selon la répartition mobile / ordinateur dans Matomo.
- 09/12/2026 : `npm run build` relancé après les corrections du jour (19 hooks `created` → `mounted`, `OverlayForm`, 6 `v-model` → `:active`, `ascents/outdoor/new.vue` ; 22 fichiers de `app/`) : OK en 1 min 23 s (Node 24.16.0), mêmes 15 avertissements que le build du matin, aucun nouveau. Lint complet : 0 erreur, 2 avertissements (inchangés).
- 09/12/2026 : bloc « Compte de test » (e-mail et mot de passe) retiré de ce fichier à la demande de l'utilisateur·ice ; identifiants gardés hors dépôt le temps de la migration. **Le mot de passe reste dans l'historique git** (commit `3adf04f3`, présent seulement en local à cette date).
- 09/12/2026 : compte rendu final des lots 2.5 à 2.7 rédigé (section après le lot 2.7).
- 11/12/2026 : **grille Vuetify 2 restante** (signalé en test sur `/home/messenger` : liste des conversations trop large, page entière qui défile).
  - **Cause** : les classes `col-12 col-md-4…` et `row` n'existent plus en Vuetify 4 (les colonnes sont pilotées par les props, classes `v-col--cols-md-4` et variables CSS). Un `v-col` sans prop prend une part égale de la ligne : la messagerie était en 50/50 (526 px / 550 px) au lieu de 1/4 – 3/4. Le correctif de l'étape 0.c (`col-12 col-md-6` → `cols="12" md="6"`) n'avait pas été généralisé : **119 occurrences dans 44 fichiers**.
  - **Converti** : 97 `v-col` par script (classes → `cols`, `sm`, `md`, `lg`, `xl`, les autres classes gardées) ; quand seule une taille par point de rupture était donnée (`col-md-6`), ajout de `cols="12"` (en Vuetify 2, pleine largeur sous ce point ; en Vuetify 4, sans `cols`, colonnes côte à côte sur mobile) : 19 colonnes dans 10 pages (`merci`, `contact`, `delete-account`, `support-us`, `api-and-developers`, newsletters, abonné·es). À la main : `div.row` / `div.col-*` → `v-row` / `v-col` (`library`, `alternatives`, favoris falaises et salles, `MyFollowedCrags`, `MyFollowedGyms`, `GuideBookStoreHeader`) ; `v-sheet class="col-12"` (titre d'année de `library`) → `w-100 pa-3` ; classe dynamique `col-md-6` (page grimpeur·euse) → `:md` ; prop `lg-col` de `PhotoGallery` / `CragRouteVideos` (valeurs `col-lg-4`…, posées en classe et donc sans effet) → nombre de colonnes passé à `lg` (`lg-col="4"`). Classes `order-*` gardées (elles existent en Vuetify 4).
  - **Messagerie, défilement de la page** : hauteur `calc(100vh - 125px)` (117 px sur mobile) calée sur les barres de Vuetify 2 ; la barre du bas fait maintenant 60 px (4 px de trop sur mobile). Remplacée par `calc(100dvh - var(--v-layout-top) - var(--v-layout-bottom) - 61px)` (hauteurs réelles des barres posées par Vuetify sur `v-main`, 61 px = en-tête de page), règle mobile supprimée. **À savoir** : en dev, la pastille Nuxt DevTools (`<devframes-onboard>`, ajoutée en bas de `body`) ajoute 24 px de défilement à toutes les pages en pleine hauteur ; absente en production.
  - Vérifié : lint OK sur les 48 fichiers modifiés ; Chrome headless connecté·e (1400×900 et 390×800, pastille DevTools retirée) : messagerie 257 / 819 px, aucun défilement de la page, y compris avec 30 conversations simulées dans le DOM (seule la liste défile) ; `library` en 3 colonnes, `delete-account`, `merci`, `contact`, `about/partner-search` en 2 colonnes sur ordinateur et pleine largeur sur mobile ; aucune erreur ni avertissement. **Non vérifié** : une vraie conversation (le compte de test n'en a pas), les favoris et abonnements (listes vides), galeries photo d'une voie et d'un secteur.
  - **Build cassé par un fichier du commit `10a2d9ff`** (sans lien avec la grille) : `components/gyms/admin/GymAdminSprayWallFigures.vue:73`, parenthèse fermante manquante après `.then((resp) => { … }` → erreur de syntaxe, build et lint en échec. Corrigé avec l'accord de l'utilisateur·ice. Lint complet : 0 erreur, 2 avertissements (inchangés) ; `npm run build` OK en 1 min 47 s (Node 24.16.0), avertissements habituels seulement (Sentry sans jeton, Sass `@import`, i18n `legacy`, taille des morceaux).
- 11/12/2026 : **messagerie sur mobile**, vérifiée avec une conversation de test créée par l'interface dans la base locale (compte de test ↔ compte local « jean » `@jean-1`, conversation 8933, 16 messages ; e-mails de l'API en `letter_opener` en dev, rien n'est envoyé).
  - **Retour à la liste depuis « Écrire un message »** (`messenger/new.vue`) : flèche sur mobile, comme dans une conversation (événement `showMessengerConversationList`). Titre « Retour aux conversations » ajouté aux deux flèches.
  - **Liste vide** (`ConversationsList.vue`) : la `v-list` vide (bande blanche de 8 px) remplacée par « Vous n'avez pas encore de conversation ».
  - **Conversation introuvable** (`[conversationId]/index.vue`) : la page s'affichait avec `conversation` à `null` (erreur « reading 'id' », dont l'appel `/read` du `beforeUnmount`). Maintenant : message « Cette conversation n'existe pas ou vous n'y avez pas accès » (404) et appel `/read` seulement si la conversation existe. Une conversation d'un autre compte (403) mène, comme avant, à la page « droits insuffisants » du plugin `$axios`.
  - **Marges** : colonne des messages `pl-6 pr-0` → `px-2 pl-md-3 pr-md-6` ; liste `pr-0` → `pr-2` (sur mobile, 8 px de chaque côté au lieu de 24 / 0 ; les marges négatives des lignes de Vuetify 2, qui compensaient, n'existent plus).
  - **Trouvés en vérifiant** : (1) le formulaire d'envoi passait sous la barre du bas sur mobile : hauteur du bloc messages calculée avec un titre de 44 px alors qu'il en fait 56 sur mobile (bouton retour) → feuille en colonne flex, titre à sa hauteur, liste `flex: 1` / `min-height: 0`, formulaire `flex: 0 0 auto` ; (2) la conversation ne s'ouvrait pas sur le dernier message : `MarkdownText` chargé en asynchrone (`defineAsyncComponent`) s'affichait après le défilement vers le bas (liste de 1000 px au défilement, 1408 px ensuite) → import direct dans `ConversationMessageItemList.vue` ; (3) écouteurs `resize` jamais retirés (`messenger.vue`, `[conversationId]/index.vue`) → `removeEventListener` dans `beforeUnmount`.
  - **Seuil mobile** : `window.innerWidth < 960` (valeur `md` de Vuetify 2) remplacé par `$vuetify.display.thresholds.md` dans les 3 pages, pour rester aligné sur les colonnes `md` de la grille.
  - Vérifié (Chrome headless, 390×800 tactile et 1400×900, pastille DevTools retirée) : aucun défilement de la page ; conversation ouverte sur le dernier message (écart 0 px) ; parcours mobile liste → nouveau → retour → conversation → retour ; liste vide simulée (réponse d'API interceptée) ; 404 et 403 sans erreur JavaScript. Lint 0 erreur, build OK (1 min 23 s). Reste en l'état : sur mobile, ouvrir directement `/home/messenger/new` affiche la liste (l'événement émis au montage de la page enfant arriverait avant l'écoute du parent ; comportement de Nuxt 2).
  - **Point à décider, toute l'application** : les **points de rupture de Vuetify 4 ne sont pas ceux de Vuetify 2** : `md` 840 px (960), `lg` 1145 px (1264), `xl` 1545 px (1904), `sm` inchangé à 600 px. Toutes les props `md` / `lg` / `xl` de la grille, les classes `d-md-*`, `pa-lg-*`… et `$vuetify.display` basculent donc plus tôt qu'en Nuxt 2 (ex. sur un écran de 1200 px, la messagerie est en mise en page `lg`). Pour retrouver exactement l'ancien rendu : `display.thresholds` dans `nuxt.config.ts` (`{ md: 960, lg: 1264, xl: 1904 }`, `xxl`, absent de Vuetify 2, à placer au-delà). Non modifié. **Décision de l'utilisateur·ice le 11/12/2026 : on garde les seuils de Vuetify 4** (pas de `display.thresholds`). Les seuils écrits en dur dans le code doivent lire `$vuetify.display.thresholds` plutôt que reprendre les valeurs de Vuetify 2.
- 11/12/2026 : **seuil mobile et requêtes CSS alignés sur Vuetify 4 (840 px)**, à la demande de l'utilisateur·ice.
  - **Régression trouvée** : `mobileBreakpoint: 'sm'` (repris de `vuetify.options.js`) n'a pas le même sens : en Vuetify 2, « jusqu'à `sm` inclus » (mobile sous **960 px**) ; en Vuetify 4, « sous `sm` » (mobile sous **600 px**). Mesuré : entre 600 et 960 px, la barre du haut et le menu d'ordinateur s'affichaient, mais l'en-tête de page collant (`main.scss`) restait en position « mobile » (`top: 0`) et passait sous la barre du haut. **Décision de l'utilisateur·ice : mobile sous 840 px** → `display: { mobileBreakpoint: 'md' }` dans `nuxt.config.ts` (seuil `md` de Vuetify 4, cohérent avec la grille).
  - **11 requêtes CSS** au seuil `md` de Vuetify 2 passées à 840 px : `max-width: 959px` / `960px` → `839px`, `min-width: 960px` → `840px`. Fichiers : `assets/main.scss` (en-tête de page collant), en-têtes collants des recherches (`OutdoorSearchCragOverview`, `OutdoorSearchCragRouteOverview`, `OutdoorSearchGuideBookOverview`, `IndoorSearchOverview`, `CommunitySearchOverview`), flèches de défilement (`DailyAscents`, `CragCarousel`, `GymCarousel`, `HomeLastAdded`), bordure du bandeau d'accueil (`HomeHeader`). Plus aucune valeur 959 / 960 / 1264 / 1904 utilisée comme seuil dans `app/`.
  - Vérifié dans Chrome headless (599, 700, 839, 840 et 1000 px, page défilée de 600 px) : sous 840 px barre du bas, pas de barre du haut, en-tête de page collé à 0 ; à partir de 840 px barre du haut, en-tête collé à 64 px ; en-têtes des 5 recherches à 64 px sous 840 px ; bordure arrondie du bandeau d'accueil (anonyme) et flèche des croix du jour (`/outdoor`, connecté·e) qui basculent entre 839 et 840 px ; aucune erreur. Lint 0 erreur, build OK (1 min 22 s). **Non vu** : les flèches de `CragCarousel`, `GymCarousel` et `HomeLastAdded` (pas de favoris ni de position pour le compte de test ; même règle que `DailyAscents`).
  - **Anomalie relevée (déjà là en Nuxt 2), corrigée à la demande de l'utilisateur·ice** : sur ordinateur, les pages `/outdoor/search/*`, `/indoor/search` et `/community/search` gardaient leur en-tête de recherche collant à `top: 0`, donc sous la barre du haut et sous l'en-tête de page (collé à 64 px) quand on fait défiler la page. Les 5 composants (`OutdoorSearchCragOverview`, `OutdoorSearchCragRouteOverview`, `OutdoorSearchGuideBookOverview`, `IndoorSearchOverview`, `CommunitySearchOverview`) : la requête `max-width: 839px` → `top: 64px` est remplacée par `.v-main .xxx-container-header { top: calc(var(--v-layout-top) + 64px) }` (hauteur réelle de la barre du haut posée par Vuetify, 0 sur mobile, + 64 px d'en-tête de page). Limité à `.v-main` : en mode `dialog` (`OutdoorGlobalSearch`, inutilisé aujourd'hui, `mode` vaut `link` par défaut), l'en-tête reste à `top: 0` dans la boîte de dialogue. Vérifié dans Chrome (599, 839, 840 et 1400 px, page défilée) : en-tête de recherche collé juste sous l'en-tête de page (64 px sur mobile, 128 px sur ordinateur) sur les 5 pages ; lint OK.
- 11/12/2026 : **pastilles d'environnement du menu** (`AppEnvironmentSwitch.vue`). Les pastilles passées en `variant="tonal"` par l'utilisateur·ice n'ont plus de bordure : les règles `border-color` (repère de l'environnement en cours) ne se voyaient plus. La pastille active reçoit maintenant la couleur de l'environnement par la prop `color` (`#31994e` / `#743ad5` / `#007b8b`, méthode `chipColor`), les autres restent neutres ; `border-color` retirés (sans effet). Vérifié dans Chrome : bonne pastille colorée au chargement de `/outdoor`, `/indoor`, `/community/search`, d'une falaise, et en navigation par les pastilles (pas de retard d'une page) ; thème sombre OK ; aucune erreur. La « pastille Outdoor en vert » vue sur `/community/search` venait d'une capture faite pendant la modification du composant : non reproduite.
- 11/12/2026 : **barre de navigation du bas** (`AppBottomNavigation.vue`) : les libellés s'affichaient au-dessus des icônes. En Vuetify 2, les boutons de `v-bottom-navigation` étaient en `flex-direction: column-reverse` (libellé écrit avant l'icône, affiché dessous) ; Vuetify 4 empile dans l'ordre du HTML. Le changement listé dans la phase 0 (« l'icône passe avant le libellé ») n'avait pas été appliqué : icône (ou logo SVG pour « Accueil ») placée avant le `<span>` dans les 5 boutons. Icônes passées à `size="27"` (24 px par défaut), la hauteur du logo. Lint OK.
- 11/12/2026 : **fond des onglets (`v-tabs`), analyse seulement, rien n'est modifié**. En Vuetify 2, la barre interne `.v-tabs-bar` prenait le fond du thème : blanc en clair, gris foncé en sombre (valeurs de mémoire, Vuetify 2 n'est plus installé). D'où, sur `master`, la classe `.transparent-tabs` pour l'enlever et la règle `#121212` de l'en-tête de page en sombre. En Vuetify 4.3.6, `VTabs.css` ne donne **aucun fond** à `.v-tabs` (sauf la variante `inset`) ; la prop `bg-color` existe, mais aucun `<v-tabs>` du projet ne l'utilise (aucun `background-color` non plus sur `master`). L'utilisateur·ice préfère garder le comportement de Vuetify 4 (pas de fond par défaut), qui laisse plus de liberté.
  - **Changement visible**, barre posée directement sur le fond de la page (gris `rgb(240, 240, 245)` en clair, `#121212` en sombre) : la barre blanche arrondie devient transparente et son arrondi ne sert plus à rien. `GymRouteTable.vue` (onglets des espaces, `rounded mb-2`) ; `GymAdminRoutesTabs.vue` (pages admin tables, statistiques, statistiques croisées, `rounded`) ; `admins/championships/[championshipId].vue` et `admins/contests/[contestId].vue` (`rounded mt-2`) ; `admins/contests/[contestId]/index.vue` (étapes, `rounded-sm`) ; `contests/[contestId]/[contestName].vue` (page publique, `rounded mt-3`) ; `PublicationForm.vue` (pages new et edit de publication, `border-radius: 10px 10px 0 0`, c'était l'onglet du haut d'un bloc blanc) ; `GymLabelTemplateForm.vue` (en modification seulement, dans une `v-card` grise `back-app-color`, voir le point sur `v-tabs-window`).
  - **Aucun changement visible**, barre dans une carte ou un panneau, qui lui donne son fond : `ContestParticipantCard`, `PhotoCardInfo` (carte sombre), `admins/spaces/edit-three-d.vue` (`v-sheet`), `GymRouteInfo` et `SprayWallRouteInfo` (fiche voie, `border-bottom`, contexte non vérifié en détail), `PageHeader` (dans `page-header-sheet`). `UserMediaTabs` et `climbers/[userName]/ascents.vue` voulaient déjà un fond transparent (`.transparent-tabs`).
  - **CSS devenu sans effet, supprimé le 11/12/2026 à la demande de l'utilisateur·ice** : `.transparent-tabs` dans `main.scss` (la barre est déjà transparente) et la classe sur les deux `<v-tabs>` qui la portaient (`UserMediaTabs.vue`, `climbers/[userName]/ascents.vue`) ; `.v-theme--dark .page-header-sheet .v-tabs { background-color: #121212 }` (le parent est déjà en `#121212`). Lint des deux fichiers OK ; rendu non vérifié à l'écran.
  - **Contenu des onglets (`v-tabs-window`), 10 fichiers** : en Vuetify 2, `v-tabs-items` avait aussi le fond du thème (blanc en clair). `v-tabs-window` n'en a plus et, contrairement à `v-tabs`, n'a **pas de prop `bg-color`** (ni `VWindow.js` ni `VTabsWindow.js` ne gèrent de couleur de fond) : seule une classe (`bg-surface`) ou un conteneur peut lui en donner un. Constat de l'utilisateur·ice sur `PublicationForm` : `bg-color="surface"` sur `<v-tabs>` ne colore que la barre.
    - **Changement visible** : `PublicationForm.vue` (contenu sur le gris de la page sous la barre blanche ; arrondis de 10 px répartis entre `v-tabs` et `v-tabs-window`, solution conseillée : un seul `v-sheet rounded="lg"` autour des deux) ; `GymLabelTemplateForm.vue` (onglets et contenu affichés seulement en modification, dans une `v-card` en `back-app-color` : barre et contenu étaient blancs sur fond gris, ils sont maintenant gris ; à vérifier à l'écran, les blocs `border rounded` du contenu ont peut-être été pensés pour ce fond).
    - **Aucun changement visible** : `ContestParticipantCard` (dans une `v-card`), `PhotoCardInfo` (`v-card` sombre), `PublicationAttachmentsModal` (`v-card-text`), `edit-three-d.vue` (`v-sheet`), `GymRouteInfo` et `SprayWallRouteInfo` (toujours dans `DownToCloseDialog`, qui est un `v-sheet`, ou dans une `v-card` ; vaut aussi pour leurs barres d'onglets) ; `contests/index.vue` (contenu = `v-list`, qui a son propre fond ; seul le `rounded` du `v-tabs-window` ne sert plus) ; `admins/spray-walls/index.vue` (les éléments de fenêtre ont déjà `back-app-color`, qui forçait le gris de la page par-dessus le blanc de Vuetify 2 : rendu identique, classe devenue redondante).
    - Ces deux fichiers ne s'ajoutent pas aux 8 barres : ils y figurent déjà. Le choix à faire porte donc, pour `PublicationForm` et `GymLabelTemplateForm`, sur la barre **et** le contenu.
  - **À décider** pour les 8 barres du premier point : leur redonner un fond au cas par cas (`bg-color="surface"`, qui suit le thème clair ou sombre), ou les laisser transparentes et retirer les `rounded` devenus inutiles. **Non vérifié à l'écran** : pages de compétition (publique et admin) et table des voies admin, en thème clair et sombre.
- 11/12/2026 : **lecteur vidéo Oblyk** (`components/ui/OblykVideo.vue`), relu puis corrigé à la demande de l'utilisateur·ice.
  - **Lié à la migration** : badge « en cours de traitement » (`v-chip color="rgba(0,0,0,0.5)"`) : Vuetify 4 ne choisit pas de couleur de texte pour un fond semi-transparent (`computeColor`, `composables/color.js`), le texte suivait le thème (foncé en clair sur fond noir à 50 %) → `theme="dark"`.
  - **Défauts déjà là en Nuxt 2** : (1) proportions, durée et badge calculés en `mounted` : le serveur rendait toujours un cadre 4/3 sans badge, corrigé au montage (saut de mise en page, fort pour une vidéo verticale) → `computed` (`aspectRatio`, `duration`, `workInProgress`) ; (2) `fullScreen` ne repassait jamais à `false` : contrôles natifs gardés après la sortie du plein écran → écouteur `fullscreenchange` sur `document` (retiré en `beforeUnmount`) et `webkitendfullscreen` sur la vidéo ; `requestFullscreen()` absent de Safari sur iPhone → repli sur `webkitEnterFullscreen()` ; promesse de `requestFullscreen()` interceptée ; (3) `play()` sans `.catch` (erreur non gérée remontée à Sentry, état « lecture » gardé si elle échoue) → `play` et `loading` remis à `false` en cas d'échec.
  - **Nettoyage** : style `.oblyk-video-info` sans élément, espace en tête de `' 4 / 3'` (disparue avec le `computed`), `mb-4` sur le texte de repli dans `<video>`.
  - Vérifié : lint OK. **Non vérifié** : rendu et lecture à l'écran (pas testé dans le navigateur), plein écran sur iPhone. Reste en l'état : cliquer sur « plein écran » avant la première lecture demande le plein écran d'une `<video>` encore en `d-none` (comportement de Nuxt 2).
- 11/12/2026 : **lecteur vidéo Oblyk, reprise des améliorations d'oblyk-embedded** (commit `c002633` de ce projet), à la demande de l'utilisateur·ice.
  - **Repris** : format (`aspect-ratio`) posé sur le cadre, hauteur plafonnée à `min(70vh, 560px)`, miniature et `<video>` en `position: absolute` sur tout le cadre (`object-fit: contain`) ; fond flouté tiré de la miniature (`blur(28px) brightness(0.55) saturate(1.3)`, fondu à son chargement, fond gris semi-transparent avant) ; voile dégradé noir sous les contrôles (clics laissés passer sauf sur les boutons) ; indicateur de chargement dans la miniature, bouton lecture affiché une fois la miniature chargée ; format mesuré sur la miniature puis la vidéo et durée lue sur la vidéo quand l'API ne les donne pas (ajoutés aux `computed`, les métadonnées de l'API restent prioritaires) ; boutons lecture / rejouer centrés et floutés. `cover` retiré de la miniature (sinon recadrage d'une miniature verticale, puis saut au lancement).
  - **Gardé d'oblyk-app** : barre de progression blanche, `.catch` sur `play()`, `theme="dark"` du badge, prop `rounded`.
  - **Trouvé en vérifiant (lié à la migration)** : les boutons son et plein écran étaient collés au logo au lieu d'être à droite : le `margin-right: 8px` du style scopé (hors couche) d'`AnimateOblykLogo` l'emporte sur l'utilitaire `mr-auto` (couche Vuetify) → `<v-spacer />`. Aucun autre usage d'`animate-oblyk-logo` ne porte de classe de marge. Signalé ensuite par l'utilisateur·ice : logo 3 px plus bas que les icônes son et plein écran (son `margin-top: 5px` compte dans l'`align-center`) → `margin-top: 0` sur `.oblyk-svg-logo` dans la barre de contrôles ; vérifié dans Chrome : centres du logo et des icônes à la même hauteur.
  - Vérifié dans Chrome (1400×900, `/gyms/663/climb-up-istres/admins/videos`, vidéos 1080×1920) : cadre 534×560 (plafond atteint), fond flouté sur les côtés, voile sous les contrôles, boutons à droite ; lecture lancée (vidéo jouée, barre de progression affichée), aucune erreur en console. Lint OK. **Non vérifié** : thème sombre, mobile, vidéo sans métadonnées (format et durée mesurés), plein écran, rendu serveur (page réservée aux admins).
- 11/12/2026 : **`ml-auto` / `mr-auto`, analyse à la demande de l'utilisateur·ice** (impression que les classes ne marchaient plus).
  - **Les classes fonctionnent** : Vuetify 4.3.6 les génère (`.ml-auto { margin-left: auto }`, `.mr-auto { margin-right: auto }`, couche `vuetify-utilities.helpers`, sans `!important`). Vérifié dans Chrome : un enfant `ml-auto` d'une div flex de 500 px reçoit 492 px de marge ; sur l'accueil et 4 pages de salle et d'admin, les seuls éléments à 0 px n'ont aucune place libre (voisins qui occupent toute la largeur, `v-spacer` ne ferait pas mieux).
  - **Pourquoi elles semblent cassées** : (1) **le parent n'est plus en flex** : en Vuetify 4, `v-card-title` est en `display: block` (flex en Vuetify 2) et le slot par défaut de `v-list-item` est dans `.v-list-item__content`, qui n'est pas flex (voir le correctif des lignes de voies au lot 2.5) ; `v-card-actions` et `v-toolbar` restent en flex ; (2) **un style hors couche sur l'élément** : un `margin-left` / `margin-right` scopé ou global non mis en couche l'emporte toujours sur l'utilitaire (cas d'`AnimateOblykLogo` dans le lecteur vidéo, plus haut).
  - **Règles retenues** : mettre `d-flex` explicitement sur le parent direct quand on aligne avec `ml-auto` / `mr-auto` ; dans un `v-list-item`, utiliser le slot `#append` ; si le parent est flex et que rien ne bouge, chercher un voisin qui prend la place (`v-text-field`, `v-select`, `flex-grow-1`, `width: 100%`) ou une marge hors couche sur l'élément.
  - **Contrôle par script des 120 usages de `app/`** (104 `ml-auto`, 16 `mr-auto`) : un seul cas cassé, le titre de la boîte « Tombola » (`contests/rankers/[contestId]/[contestName]/index.vue`, `div.ml-auto.mr-auto` dans un `v-card-title` devenu bloc, texte plus centré) → `div` retirée, `text-center` sur le `v-card-title`. Composants du projet portant `ml-auto` / `mr-auto` (`GymRouteAvatar`, `GymRoutesFilterBtn`, `IndoorSubscriptionBenefits`, `MarkdownText`) : aucune marge gauche ou droite sur leur racine. Lint OK ; rendu de la boîte « Tombola » non vérifié à l'écran.
  - **Remarque** : en dev, la feuille `vuetify.settings.scss` est chargée deux fois (`<link>` du rendu serveur et style injecté par Vite) : comportement habituel de Nuxt en dev, sans effet sur le rendu ; non vérifié sur un build de production.
- 11/12/2026 : **titres et descriptions des pages : blocs `i18n: {}` locaux → `i18n/locales/meta/`**, décision de l'utilisateur·ice (bonne pratique plutôt que masquer les avertissements).
  - **Constat** : environ 300 avertissements `[intlify]` dans le terminal de `nuxt dev` (« Not found 'x' key in 'fr' locale messages » puis « Fall back to translate 'x' with root locale ») pour des clés pourtant présentes dans `fr-FR.js`. Cause : en mode legacy, un composant qui déclare `i18n: { messages }` reçoit sa propre instance vue-i18n ; chaque `$t` d'une clé globale y échoue d'abord (1er avertissement) puis passe à l'instance globale (2e). `silentFallbackWarn: true` ne suffit pas : l'instance locale hérite des réglages de la globale, et l'avertissement de repli s'affiche si l'un des deux réglages (`fallbackWarn` ou `missingWarn`) est actif (`vue-i18n.mjs` 11.4.26, lignes 401-411 et 584). Pas lié à la montée de Vuetify en 4.4.0 faite le même jour.
  - **Option écartée** : `silentTranslationWarn: true` (une ligne), qui aurait aussi caché les vraies clés manquantes.
  - **Fait (script)** : les 234 blocs (221 pages, 12 concerns, `error.vue`) ne contenaient que `metaTitle` (234) et `metaDescription` (94). Déplacés dans `i18n/locales/meta/fr-FR.js` et `meta/en-US.js` (967 lignes chacun, même structure), déclarés dans `nuxt.config.ts` (`files: ['fr-FR.js', 'meta/fr-FR.js']`, idem `en`) ; 445 appels `$t('metaTitle' | 'metaDescription')` remplacés. Clés : `meta.<chemin>.title` / `.description`, chemin calqué sur `app/pages/` (segments en camelCase, `index` final retiré, groupe de segments dynamiques nommé d'après la ressource : `crags/[cragId]/[cragName]/guide-books.vue` → `meta.crags.crag.guideBooks`), accueil `meta.index`, concerns `meta.concerns.<ressource>`. `home/ascents/outdoor.vue` et `outdoor/index.vue` (textes identiques) partagent `meta.home.ascents.outdoor`. Contrôlé avant : aucune des 23 pages ayant un bloc et un concern à bloc n'utilise les computed du concern (`cragMetaTitle`…), donc aucun texte ne change. Convention mise à jour dans `AGENTS.md` (plus de bloc `i18n: {}` local).
  - Vérifié : lint 0 erreur ; plus aucun bloc `i18n: {}` ni appel `$t('metaTitle')` dans `app/` ; titres et descriptions rendus par le serveur de dev sur `/`, `/about`, `/glossary`, `/sign-in`, une falaise et ses topos (interpolations `{name}`, `{region}`, `{city}`), une salle, la page d'erreur (« Page introuvable »). **Non vérifié** : disparition des avertissements dans le terminal (à confirmer par l'utilisateur·ice), langue anglaise.
  - **Anomalies relevées, non corrigées** : (1) une falaise inexistante (`/crags/999999999/x`) donne une erreur 500 au lieu d'une 404 : `CragPageHeader.vue` lit `crag.name` alors que `crag` vaut `null` (le rendu passe ensuite à la page d'erreur) ; (2) faute dans le titre du lexique, « Lexique des terms d'escalade » : **corrigée** (« termes », `meta.concerns.word` et `meta.glossary`, à la demande de l'utilisateur·ice) ; (3) description de Climb Up Istres : « … à Istres en  (proche de … » : `{region}` vide, la salle n'a pas de région dans les données de l'API.
- 12/12/2026 : **barre de chargement bloquée sur `/home/favorites/*` et `/home/community/*`**, signalée par l'utilisateur·ice (barre verte lente, n'arrive pas au bout).
  - **Cause** : `favorites.vue` et `community.vue` rendaient leurs pages enfants avec `<router-view>`. Le `<NuxtPage>` racine voit une page enfant à rendre (`willRenderAnotherChild`) et laisse le `<NuxtPage>` enfant émettre `page:loading:end` (`nuxt/dist/pages/runtime/page.js`) ; avec un `<router-view>` brut, personne ne l'émet et `NuxtLoadingIndicator` ne se termine jamais.
  - **Fait** : `<router-view :user="currentUser" />` → `<nuxt-page>` dans les deux pages (plus aucun `<router-view>` dans `app/`). Dans `favorites.vue`, suppression des appels `favorite_gyms` / `favorite_crags` en `mounted` (doublons des pages enfants, résultat jamais affiché, et bogué : `this.gyms = gym` dans une boucle) et des données associées.
  - Vérifié : lint OK. **Non vérifié** dans le navigateur.
  - **Corrigé ensuite, à la demande de l'utilisateur·ice** : `favorites/crags.vue` et `favorites/gyms.vue` ne déclarent pas la prop `user` (ni ne l'utilisent), qui retombait en attribut `user="[object Object]"` sur leur `<div>` racine (déjà le cas avant) → `favorites.vue` passe `<nuxt-page />` sans `:user`. `community.vue` le garde (`subscribes.vue` déclare et utilise `user`).
- 12/12/2026 : **carte des grimpeur·euses (`/maps/climbers`), le drawer de la localité ne s'ouvre pas**, signalé par l'utilisateur·ice (au clic sur un marqueur, `?locality=` apparaît dans l'URL puis disparaît aussitôt).
  - **Cause (liée à la migration)** : en Vuetify 3+/4, `v-navigation-drawer` referme un drawer `temporary` à chaque changement de route (`VNavigationDrawer.js`, observateur sur `router.currentRoute`, désactivable par `disable-route-watcher`). Dans `LocalityUsersDrawer`, c'est justement l'ajout de `?locality=` qui ouvre le drawer : l'observateur `localityId` l'ouvre, celui de Vuetify le referme juste après, puis l'observateur `localityDrawer` appelle `closeDrawer()`, qui retire le paramètre de l'URL.
  - **Fait** : prop `disable-route-watcher` sur le `v-navigation-drawer` de `LocalityUsersDrawer.vue`. La fermeture par le scrim, la croix ou le retour arrière (`localityId` vide) reste gérée par le composant. Contrôle : aucun autre drawer de `app/` n'est ouvert par un paramètre d'URL.
  - Vérifié : lint OK. **Non vérifié** dans le navigateur.
  - **Signalé ensuite (ordinateur)** : le drawer passait sous la barre du haut et sous le menu de gauche. Cause : en Vuetify 4, le drawer s'inscrit dans la mise en page de l'application ; inscrit après la barre et le menu, il reçoit un z-index plus bas et un `top` égal à la hauteur de la barre (`composables/layout.js`, styles en ligne, d'où un `z-index: 300` et un `position: fixed` du CSS sans effet). Fait : `:order="-2"` (avant le menu de gauche, `-1`) : le drawer part du haut de la page, sur toute la hauteur, au-dessus de la barre et du menu, voile compris ; retrait de `absolute` (Vuetify le met alors en `fixed`) ; CSS réduit à `width` / `max-width` (retrait de `position`, `height: 100vh !important`, `z-index` et d'une règle vide `.v-theme--light`). Lint OK. **Non vérifié** dans le navigateur, ni en mobile.
- 12/12/2026 : **`PageHeader` (en-tête des pages salle, falaise, etc.)**, à la demande de l'utilisateur·ice (page de départ : `/gyms/3/climb-up-lyon-gerland/spaces/129/bloc`).
  - **En-tête plus haut (70 px au lieu de 63 px), une fois connecté·e** : le CSS de `.page-header-sheet` n'a pas changé. Cause : le bouton d'abonnement (étoile) du titre, `small` + icône, fait 40 × 40 px en Vuetify 4 (28 × 28 px en Vuetify 2) ; il n'apparaît qu'une fois connecté·e, après l'hydratation. Fait : `:size="28"` sur `<subscribe-btn>` dans `GymPageHeader.vue` et `CragPageHeader.vue` (les deux seuls en-têtes qui l'utilisent ainsi).
  - **Nouveau style de l'onglet sélectionné** (demande de l'utilisateur·ice) : bouton tonal de la couleur de l'environnement, sans barre en dessous. `hide-slider` sur le `<v-tabs>` ; dans `main.scss` (`.page-header-sheet-tabs`) : `border-radius: 8px` sur `.v-tab` (15 px, pastille parfaitement arrondie, essayé puis écarté par l'utilisateur·ice), fond `currentColor` à 12 % d'opacité sur le `.v-btn__underlay` de `.v-tab--selected` (avec `border-radius: inherit`, sinon le fond reste carré) ; retrait de la règle `.v-tab__slider`. Ensuite, pour décoller l'onglet de la bordure basse : onglets à `height="28"` (au lieu de 30) et `margin-bottom: 2px` sur `.page-header-sheet-tabs` (hauteur de l'en-tête inchangée, vérifiée : 63 px + 1 px de bordure, 2 px sous l'onglet). Puis badges des onglets réduits de 26 à 24 px (`--v-chip-height: 24px` sur `.v-chip`) et rapprochés du bord droit (classe `--with-badge` sur les `v-tab` qui ont un badge : `padding-right: 2px` au lieu de 8 px) ; vérifié sur `/crags/107/orpierre-chateau-cascade-belleric/photos` (badges à 24 px, 2 px du bord droit, en-tête inchangé). Puis, en thème sombre, fond de l'onglet sélectionné à 30 % d'opacité au lieu de 12 % (`.v-theme--dark .page-header-sheet`), trop peu visible sinon ; texte de l'onglet sélectionné en teinte claire fixe par environnement, en thème sombre (`.v-btn__content` : extérieur `#8ee6a6`, salle `#c9adf7`, communauté `#7fe9f7`), à la demande de l'utilisateur·ice. **Cause trouvée au passage** : le fond tonal (`.v-btn__underlay`, en position absolue) était peint par-dessus le texte, non positionné, et le voilait (12 % en clair, 30 % en sombre), d'où l'essai `color-mix` d'abord sans effet visible ; fait : `position: relative` sur le `.v-btn__content` de l'onglet sélectionné. Vérifié dans Chrome, thèmes clair et sombre, sur la salle 3, Orpierre et `/climbers/leo-printemps`.
  - **Anomalie corrigée (liée à la migration)** : sur `/spaces/129/bloc`, l'onglet « Topo » (`exactPath: false`) n'était pas sélectionné, c'était l'onglet infos (le premier) qui recevait `v-tab--selected` (`mandatory: 'force'`). Cause : en vue-router 4, un lien non exact n'est actif que pour ses routes enfants, et non plus pour tout chemin qui commence par le sien ; `spaces/index.vue` et `spaces/[gymSpaceId]/[gymSpaceName]/index.vue` sont des pages sœurs. Fait, dans `PageHeader.vue` : onglet actif calculé sur `$route.path` (`activeLinkIndex` : chemin identique, ou commençant par celui du lien si `exactPath` vaut `false`, le plus long gagne), passé en `model-value` avec `:mandatory="false"` ; écouteur `@update:model-value` vide, car Vuetify ne tient le `model-value` pour contrôlé qu'avec un écouteur (sinon les liens inactifs désélectionnent l'onglet) ; couleur de l'onglet actif passée en `base-color`, car Vuetify ne colore un onglet-lien que si le lien du routeur est actif.
  - Vérifié : lint OK. **Vérifié dans Chrome** (1400 px, connecté·e) : en-tête à 63 px (+ 1 px de bordure) ; onglet actif correct et coloré sur `/spaces/129/bloc` et `/spaces` (Topo), page d'accueil de la salle (infos), `/followers`, `/admins`, `/crags/1/montiroche` et `/routes` (vert), et après un clic sur un onglet (navigation côté client). Thème sombre regardé une fois. **Non vérifié** : mobile, autres en-têtes (utilisateur·ice, secteur, topo papier…).
  - **Non traité** : une erreur `Cannot read properties of null (reading 'scrollLeft')` est apparue une fois dans l'overlay de dev sur `/spaces/129/bloc` (cause non recherchée, peut-être sans lien).
- 13/12/2026 : **variables des concerns signalées « unresolved » par l'IDE**, signalé par l'utilisateur·ice (page de départ : `admins/spray-walls/[sprayWallId]/studio.vue`, prop `:gym="gym"` de `<spray-wall-map-editor>`). Fonctionnait à l'exécution.
  - **Cause** : `useApiResource` construit l'objet renvoyé avec des clés calculées (`[name]`, `` [`${name}Pending`] ``…). L'analyse statique ne connaît pas la valeur de `name` : elle ne voit aucune propriété nommée, donc ni `gym` ni `gymPending`, etc., dans le `...useGymFetchConcern()` du `setup ()`. Vue fusionne l'objet à l'exécution, d'où l'absence d'erreur. Touchait toutes les variables chargées par `useApiResource`.
  - **Fait** : clés écrites en clair. Chaque appel lit les quatre valeurs par décomposition puis les renvoie sous leur nom : `const { gym, gymPending, gymError, refreshGym } = useApiResource('gym', …)` puis `return { gym, gymPending, gymError, refreshGym }`. Testé d'abord sur `GymFetchConcern` (validé par l'utilisateur·ice dans l'IDE), puis appliqué par script aux 23 autres concerns (commentaire « Chargement de … (ancien fetch() du concern) » supprimé, mixins vides écrits `export const XConcern = {}`) et aux 13 fichiers de `app/pages/` qui appelaient `useApiResource` directement (décomposition placée avant le `return` du `setup ()`, les quatre valeurs gardées même inutilisées). `useApiResource` lui-même n'a pas changé.
  - **`routes/new.vue` et `routes/[cragRouteId]/[cragRouteName]/edit.vue`** utilisent maintenant `useCragConcern`, `useCragSectorConcern` et `useCragRouteConcern` au lieu de recopier leurs URL (composables seulement, sans les mixins, ces pages ayant leur propre `head()`).
  - Plus aucun `return useApiResource(…)` ni `...useApiResource(…)` dans `app/`. Comportement inchangé (mêmes URL, mêmes clés, mêmes noms exposés).
  - Vérifié : lint OK sur les fichiers modifiés. **Non vérifié** : la disparition des avertissements dans l'IDE ailleurs que sur `studio.vue`, et les pages dans le navigateur.
  - **Commentaire d'en-tête de `app/composables/useApiResource.js` mis à jour** : exemple d'un concern avec la décomposition, et règle « jamais `return useApiResource(…)` ni `...useApiResource(…)` dans un `setup()` », avec la raison.
- 13/12/2026 : **Sentry retiré**, décision de l'utilisateur·ice (non utilisé).
  - **Fait par l'utilisateur·ice** (commit `367cd73f`) : `npm uninstall @sentry/nuxt` (`package.json`, `package-lock.json`).
  - **Fait ensuite** : suppression de `sentry.client.config.ts` et `sentry.server.config.ts` ; dans `nuxt.config.ts`, module `@sentry/nuxt/module`, bloc `sentry: { telemetry: false }` et clés `VUE_APP_SENTRY_DNS`, `VUE_APP_SENTRY_DISABLED`, `VUE_APP_SENTRY_ENVIRONMENT` de `APP_ENV_KEYS` retirés ; `sentryDsn`, `sentryDisabled`, `sentryEnvironment` retirés d'`AppEnv` ; les 3 variables retirées de `.env.example` ; `AGENTS.md` mis à jour (pile, configuration). Aucun usage dans `app/`, `server/` ni le déploiement (le lancement avec `node --import …sentry.server.config.mjs` prévu au lot 2.7 n'avait pas été mis en place).
  - Vérifié : lint OK ; `npm run build` OK en 44 s (Node 24.16.0), plus aucun avertissement Sentry. Client 7,16 Mo (2,39 Mo gzip) au lieu de 7,59 Mo (2,57 Mo gzip), Nitro 25,66 Mo au lieu de 29,32 Mo. Avertissements restants, déjà connus : i18n legacy, `workbox` (Vite PWA), `css.devSourcemap`, `@import` Sass, fichiers de plus de 500 kB.
  - **À faire hors dépôt** : retirer les variables `VUE_APP_SENTRY_*` des `.env` (local, staging, production) ; sans effet si elles restent.
- 13/12/2026 : **avertissement de build `css.devSourcemap` corrigé**, à la demande de l'utilisateur·ice.
  - **Cause** : l'option n'est pas dans notre configuration. `@nuxt/vite-builder` 4.7.1 la passe toujours à Vite (`css: { devSourcemap: !!nuxt.options.sourcemap.client }`, et `.server` pour le serveur), et Vite 8.4.1 avertit dès qu'elle est définie (`config.css?.devSourcemap !== undefined`), d'où deux avertissements par build. Impossible de l'annuler par `vite: { css: … }` (la valeur de Nuxt est fusionnée après, et une valeur `undefined` est ignorée à la fusion) ; les hooks Nuxt `vite:extendConfig` / `vite:configResolved` le permettraient mais sont dépréciés.
  - **Fait** : petit plugin Vite `oblyk:css-dev-sourcemap` dans `nuxt.config.ts` (`vite.plugins`). Son hook `config` s'exécute avant le contrôle de Vite : il recopie la valeur dans `dev.sourcemap.css` (sauf si `dev.sourcemap` est déjà un booléen ou a déjà `css`) et supprime `css.devSourcemap`. Même effet : Vite ne se sert de `css.devSourcemap` que comme valeur par défaut de `dev.sourcemap.css`. **À retirer** quand Nuxt ne passera plus l'option.
  - Vérifié : lint OK ; `npm run build` OK, plus d'avertissement `css.devSourcemap`, tailles identiques (client 7,16 Mo, Nitro 25,66 Mo). Durée 1 min 28 s au lieu de 44 s, machine chargée pendant le build (charge 12) ; le plugin n'apparaît pas dans les temps des plugins. **Non vérifié** : les sourcemaps CSS en dev (`nuxt dev`).
- 13/12/2026 : **avertissement de build `@import` Sass corrigé**, à la demande de l'utilisateur·ice.
  - **Cause** : `@import "assets/leaflet-marker-cluster";` dans le `<style lang="scss">` de `app/components/maps/LeafletMap.vue` (seul `@import` Sass de `app/`) ; `@import` est déprécié par Dart Sass et sera retiré en 3.0.
  - **Fait** : remplacé par `@use "assets/leaflet-marker-cluster";`. Le fichier importé est du CSS pur (aucune variable, mixin ni fonction), donc `@use` l'inclut à l'identique.
  - Vérifié : lint OK ; `npm run build` OK, plus d'avertissement `@import` ; le CSS des clusters est bien présent dans `.output/public/_nuxt/LeafletMap.*.css`. **Non vérifié** dans le navigateur (affichage des groupes de marqueurs sur une carte).
- 13/12/2026 : **avertissement de build `workbox` (Vite PWA) corrigé**, à la demande de l'utilisateur·ice.
  - **Cause** : option `pwa.workbox` dépréciée par `@unplugin-pwa/core` 8.0.15 (dépendance de `@vite-pwa/nuxt` 2.0.5), remplacée par `pwa.generateSW` (même contenu : les options sont lues dans `generateSW ?? workbox`, `dist/config.mjs`).
  - **Fait** : `workbox: {` → `generateSW: {` dans `nuxt.config.ts`, contenu inchangé.
  - Vérifié : lint OK ; `npm run build` OK, plus d'avertissement Vite PWA ; `.output/public/sw.js` identique à celui du build précédent, hors identifiant de build et empreinte de `_nuxt/builds/latest.json` (qui changent à chaque build) : mêmes 3 entrées en précache, mêmes stratégies (`/_nuxt/` en cache d'abord, pages par le réseau d'abord), nettoyage des anciens caches, pas de page de secours.
- 13/12/2026 : **vue-i18n passé du mode legacy au mode composition**, décision de l'utilisateur·ice (revient sur la décision de la phase 0 « API legacy »). Origine : avertissement de build `types: 'legacy' is deprecated` de `@nuxtjs/i18n` 10.8.0 ; retirer seulement `types: 'legacy'` aurait donné des types faux (`$i18n` typé `Composer`) pour l'IDE.
  - **Inventaire** : `globalInjection` vaut `true` par défaut (vue-i18n 11.4), non modifié par `@nuxtjs/i18n` : `$t` (3 992 appels dans 772 fichiers, dont 1 218 `this.$t`), `$tm` / `$rt` (`SprayWallForm.vue`) restent disponibles. Le `$t` legacy appelait déjà le `t` du composer (`vue-i18n.node.mjs`, l. 1138) : même traduction, mêmes pluriels (116 messages à ` | `, 6 appels `$t(clé, nombre)`). Dans un composant, `this.$i18n` est l'`ExportedGlobalComposer` : `locale` reste une chaîne (`AppToolBar.vue`, `DatePickerInput.vue`) ; `setLocale` / `setLocaleCookie` sont ajoutés par `@nuxtjs/i18n` dans les deux modes (`AppToolBar.vue`, `SignUpForm.vue`). Aucun `$tc`, `$te`, `$d`, `$n`, `useI18n`, `v-t`, `<i18n-t>`, bloc `i18n: {}` local.
  - **Fait** :
    - `i18n/i18n.config.ts` : `legacy: true` retiré ; `silentFallbackWarn: true` → `fallbackWarn: false` (conversion que vue-i18n faisait lui-même en legacy) ; commentaire mis à jour.
    - `nuxt.config.ts` : `types: 'legacy'` et `bundle: { compositionOnly: false }` retirés (valeur par défaut `true` : code legacy de vue-i18n retiré du bundle).
    - `app/plugins/00.vuetify-locale.js` : `nuxtApp.$i18n` est maintenant le composer global, dont la locale est une ref → `unref(nuxtApp.$i18n?.locale)` (auto-import Nuxt). Sans cela, Vuetify aurait toujours démarré en français. Plugin gardé (l'adaptateur de `vuetify-nuxt-module` chercherait les textes de Vuetify dans nos traductions, clés `$vuetify.*` absentes) ; commentaire mis à jour.
    - `AGENTS.md` : pile (mode composition, `globalInjection`) et règle des blocs `i18n: {}` locaux.
  - Vérifié : lint OK ; `npm run build` OK en 56 s, plus d'avertissement i18n ; tailles quasi identiques (client 7,16 Mo, serveur 13,05 Mo au lieu de 13,06, Nitro 25,65 Mo au lieu de 25,66). Seul avertissement restant du build : fichiers de plus de 500 kB. **Non vérifié** : tout le comportement dans le navigateur : changement de langue (textes de l'app et de Vuetify, cookie après rechargement), premier affichage en anglais avec le cookie `en`, langue choisie à l'inscription, premier jour de la semaine du sélecteur de dates en anglais, pluriels (salles suivies, likes), message HTML (suppression de compte), nom du mois dans `SprayWallForm`, absence de nouveaux avertissements `[intlify]` en console.
- 13/12/2026 : **`tsconfig.json` ajouté à la racine**, à la demande de l'utilisateur·ice. Erreurs signalées par l'IDE (antérieures aux changements du jour) : `defineI18nConfig` introuvable (`i18n/i18n.config.ts`), `request` implicitement `any` (`nuxt.config.ts`, `runtimeCaching`), `hid` inconnu (`nuxt.config.ts`).
  - **Cause** : le projet n'avait qu'un `jsconfig.json` (alias seulement) ; l'IDE vérifiait les fichiers `.ts` sans les configurations générées par Nuxt dans `.nuxt/` (auto-imports, types des modules). Avec ces configurations, `tsc` ne trouve ni l'erreur `defineI18nConfig` (`.nuxt/tsconfig.app.json`, 0 erreur) ni l'erreur `request` (`.nuxt/tsconfig.node.json`).
  - **Fait** : `tsconfig.json` standard de Nuxt 4 (`files: []`, références vers `.nuxt/tsconfig.app.json`, `.server`, `.shared`, `.node`). `checkJs` n'étant pas activé, les `.js` / `.vue` ne sont pas vérifiés, mais l'IDE connaît maintenant les auto-imports de Nuxt. `jsconfig.json` gardé pour l'instant (les alias `~/*`, `@/*` sont aussi dans la configuration générée) : à retirer s'il s'avère inutile.
  - Vérifié : `npm run build` OK (1 min 32 s, mêmes tailles). **Non vérifié** : disparition des erreurs dans l'IDE ; possible apparition de `Cannot find name 'process'` dans `nuxt.config.ts` (`@types/node` n'est pas installé ; `tsc` en relève 8 avec `.nuxt/tsconfig.node.json`).
  - **Suite, même jour** : les 8 erreurs `Cannot find name 'process'` sont apparues dans l'IDE. Deux causes : `@types/node` absent, et `.nuxt/tsconfig.node.json` généré avec `types: []` par `@nuxt/kit` (aucun `@types/*` inclus automatiquement). Fait, avec l'accord de l'utilisateur·ice : `npm install -D @types/node@^24` (24.19.5, + `undici-types` ; `package.json` et `package-lock.json`, 18 lignes) et `typescript: { nodeTsConfig: { compilerOptions: { types: ['node'] } } }` dans `nuxt.config.ts` (types de Node pour `nuxt.config.ts` seulement ; `tsconfig.app.json` garde `types: []`). Vérifié : `nuxt prepare` puis `tsc -p .nuxt/tsconfig.node.json` → seule l'erreur `hid` reste ; `tsc -p .nuxt/tsconfig.app.json` → 0 erreur ; lint OK ; `npm run build` OK. `npm install` signale des vulnérabilités (`npm audit`), non examinées.
  - **Restant** : `hid` (vraie erreur de type) : unhead 3.5.5 n'utilise plus `hid` (seulement `data-hid`, `hid` / `vmid` dépréciés) ; 1 occurrence dans `nuxt.config.ts` et 443 dans 109 fichiers de `app/` (`head()` des pages et concerns). À traiter à part.
- 13/12/2026 : **`hid` supprimés des `head()`**, à la demande de l'utilisateur·ice (erreur de type TS2353 dans `nuxt.config.ts`).
  - **Analyse** : unhead 3.5.5 ne connaît plus `hid` ; il n'est converti en `key` que par le `DeprecationsPlugin` des plugins « legacy » qu'ajoute Nuxt 4 (`nuxt/dist/index.mjs`, l. 6267-6283), qui ne sont plus chargés en compatibilité Nuxt 5. Le dédoublonnage des `<meta>` se fait par `name` / `property` (`dedupeKey`, `unhead.CEJWGQDg.mjs`) ; la clé n'y compte que pour un `name` sans « : » hors `description` / `keywords` / `robots`, ce qui ne concernait aucun des 444 `hid` (103 `description`, 26 `robots`, 315 `og:*` / `article:*`). 12 valeurs ne correspondaient pas à leur `property` (`og-description`, `o:title`… : fautes héritées de Nuxt 2), sans effet pour la même raison. Le commentaire de `nuxt.config.ts` (« clé `hid` gardée : les head() des pages la remplacent ») était faux.
  - **Fait (script)** : 444 `hid` retirés dans 110 fichiers (`nuxt.config.ts`, pages, concerns, `error.vue`) : 355 dans des objets sur une ligne, 89 lignes supprimées dans des objets sur plusieurs lignes ; commentaire de `nuxt.config.ts` supprimé. Règle ajoutée dans `AGENTS.md` (section *Pages*).
  - Vérifié : plus aucun `hid` dans `app/` ni `nuxt.config.ts` ; lint OK (1 avertissement préexistant, ordre `head` / `computed` dans `crags/…/guide-books.vue`) ; `tsc -p .nuxt/tsconfig.node.json` : 0 erreur ; `npm run build` OK. **HTML rendu comparé avant / après** (build local sur le port 4590, API locale) sur `/`, `/about`, `/glossary`, `/crags/1/montiroche`, `/gyms/3/climb-up-lyon-gerland` : balises `<meta>`, `<title>`, `<link>` du `<head>` identiques (9 ou 10 `<meta>` par page, description et Open Graph de la page bien présents à la place de ceux du layout). Aucun `data-hid` n'apparaissait déjà dans le HTML avant. **Non vérifié** : mise à jour du `<head>` lors de la navigation côté client (changement de page sans rechargement) ; page 404 (réponse de 262 octets sans `<meta>`, identique avant / après).
- 13/12/2026 : **`jsconfig.json` supprimé**, à la demande de l'utilisateur·ice : ses 4 alias (`~/*`, `@/*` → `app/*` ; `~~/*`, `@@/*` → racine) sont déclarés à l'identique dans `.nuxt/tsconfig.app.json`, que l'IDE lit via le `tsconfig.json` racine. Aucune autre référence dans le dépôt (hors ce journal). Fichier sans effet sur le lint et le build. **À vérifier dans l'IDE** : résolution des imports `~/…` et `@/…` dans les `.vue` / `.js` (elle dépend maintenant de `.nuxt/`, régénéré par `nuxt dev`, `nuxt prepare` ou le build).
