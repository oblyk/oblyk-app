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
- **Structure** : fichiers **gardés en place** (`srcDir: '.'`), pas de déplacement vers `app/`. `static/` reste le dossier public. Historique git et diffs restent lisibles.
- **Dépendances** : accord donné pour **toutes** les dépendances de la phase 2 (socle et bibliothèques tierces), listées dans le compte rendu du lot 2.1.

L'application ne fonctionnera entièrement qu'à la fin de la phase : chaque lot est vérifié par build, lint (à partir du 2.1) et pages témoins en dev et en production.

| Lot | Contenu | État |
|---|---|---|
| 2.1 | Socle : dépendances, `nuxt.config.ts`, plugins (`$bus`, `$axios`, `$auth`, `head()`, persistance), stores Pinia, middlewares, i18n, ESLint | Fait le 06/12/2026 (build OK, pages en 500 jusqu’aux lots 2.2–2.3) |
| 2.2 | Routage : renommage des pages (`_id` → `[id]`), routes « orphelines » (`orphanRoute`), options de page → `definePageMeta`, défilement (`router.options`), `<nuxt-child>` → `<NuxtPage>`, layouts et page d'erreur | Fait le 06/12/2026 (pages en 500 jusqu'au lot 2.3 : `$vuetify.breakpoint`) |
| 2.3 | Conversions Vue 3 par script : `defineAsyncComponent`, `beforeUnmount`, `model:`, `$store` → Pinia, `$tc`, `$vuetify.breakpoint` / `.theme`, `.theme--*` | Fait le 06/12/2026 (pages sans paramètre rendues côté serveur) |
| 2.4 | Concerns `fetch()` → mixin + composable `useAsyncData` (39 concerns, 36 `fetch()`) | Fait le 06/12/2026 (pages de ressources rendues côté serveur) |
| 2.5 | Vuetify 4 : correction automatique (`eslint-plugin-vuetify`), puis à la main par domaine (commun, outdoor, indoor, communauté, compétitions, admin salles…) | À faire |
| 2.6 | Bibliothèques tierces : graphiques, ActionCable, recadrage, QR code, localforage, PWA, Sentry, Matomo, robots | À faire |
| 2.7 | Finitions : règles ESLint, CI, Docker / Makefile, Capistrano / systemd, `AGENTS.md` | À faire |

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

**Concerns** (script `convert-concerns.mjs`) : les 24 concerns qui avaient un `fetch()` exportent maintenant `useXConcern()` (ex. `useCragConcern = () => useApiResource('crag', params => `/public/crags/${params.cragId}`)`). La donnée chargée est retirée de leur `data()` : c'est `setup()` qui la fournit. `CragSectorConcern` garde sa condition (pas de requête sans `cragSectorId`). Les 15 concerns sans `fetch()` ne changent pas.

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
- **Graphiques** (`this.renderChart is not a function`) : les 3 enveloppes `components/charts/*.js` utilisent l'API de vue-chartjs 3, et les options des ~15 composants appelants sont au format Chart.js 2 (`legend`, `scales.yAxes[…]`…). Pages touchées : département, figures de falaise, approches (onglet carte d'une falaise), carnets de croix, statistiques. Lot 2.6.
- **Décalages d'hydratation sur des tableaux** (`/grades`, voie, topo) : `v-simple-table` (supprimé en Vuetify 4) et `<tr>` placé directement dans `<table>` sans `<tbody>` (le navigateur ajoute un `<tbody>`, donc le DOM diffère du rendu serveur). Lot 2.5.
- Composants Vuetify 2 non résolus (`v-list-item-icon`, `v-list-item-content`, `v-subheader`, `v-list-item-avatar`…), activateurs `v-on="on"` : lot 2.5.
- Avertissements `[intlify] Not found … Fall back to translate … with root locale` : bruit de dev (traduction correcte), lot 2.7.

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
