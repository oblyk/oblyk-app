# Migration Nuxt 2 / Vue 2 → Nuxt 4 / Vue 3

Fichier de suivi de la migration : étapes faites, reste à faire, règles pour continuer, points d'avertissement.

Ce fichier a été réécrit en version courte le 13/12/2026. Le détail lot par lot (inventaires, scripts, tests navigateur cochés, journal quotidien) est dans l'historique git : `git show 1efee198:migration_nuxt4.md`, ou toute version antérieure de ce fichier.

## 1. Où on en est (16/12/2026)

- **Branche** : `devel/nuxt4` (créée depuis `devel/upgrade-nuxt`, phase 1). L'utilisateur·ice gère git (commits, fusion, push).
- **Pile en place** : Nuxt 4.7, Vue 3.5, Vuetify 4.4 (`vuetify-nuxt-module`), Pinia 4, `@nuxtjs/i18n` 10 (vue-i18n 11 en mode composition), Chart.js 4 / vue-chartjs 5, `@vite-pwa/nuxt`, Node 24.16.0.
- **État** : toute l'application tourne en Nuxt 4. Le code de tous les lots est fait. La phase de vérification est en cours : contrôle visuel par l'utilisateur·ice, tests navigateur restants, déploiement serveur non commencé.
- **Lint** : `npm run lint` passe sans erreur ni avertissement (13/12/2026).
- **Build** : `npm run build` OK le 13/12/2026 après la correction des derniers avertissements de lint (42 s, serveur 13,04 Mo, Nitro 25,64 Mo), et encore le 16/12/2026 après le passage du service worker en mise à jour automatique (34 s). Avertissements restants, non bloquants : fichiers JS de plus de 500 kB, et `PLUGIN_TIMINGS` (temps passé dans les plugins, dont 5 s pour `unplugin-pwa`), qui n'est qu'informatif.
- **Pages vérifiées sans erreur** (Chrome headless) : 76 pages publiques (production), 107 pages avec le compte de test, environ 80 pages d'administration de salle (salles 663 et 3), formulaires de création, menu, localisation, messagerie. Un parcours en dev de 301 routes ne remonte plus ni composant non résolu ni écart d'hydratation.

## 2. Grandes étapes faites

### Phase 1 — préparation sur Nuxt 2 (06/12/2026, fusionnable dans `master`, commit `3fac99f2`)

| Lot | Contenu |
|---|---|
| 1.1 | Bus `$root.$emit / $on / $off` → `this.$bus` (plugin maison, plusieurs arguments par émission) |
| 1.2 | `v-model` des composants : `value` / `input` → `modelValue` / `update:modelValue` |
| 1.3 | i18n : `%{x}` → `{x}` (923 occurrences) |
| 1.4 | `vue2-leaflet` → Leaflet utilisé directement (7 composants, `services/leaflet/LeafletHelpers.js`, `addVueControl`) ; `leaflet-editable` et `leaflet.markercluster` en dépendances directes |
| 1.5 | Retrait de `vue-lazy-hydration` : reporté puis fait en phase 2 (hydratation différée native) |
| 1.6 | Variables `VUE_APP_*` centralisées dans `AppEnv` |
| 1.7 | `OblykApi` : `CancelToken` → `AbortController` |
| 1.8 | Déclaration des `emits` dans les 73 composants qui émettent |
| 1.9 | `require('luxon')` → `import` ; commentaire en tête de `<template>` déplacé |

### Phase 0 — preuve de concept (06/12/2026, branche `poc/nuxt4`)

Elle a validé l'approche : on garde l'Options API, on recrée `$axios`, `$auth` et `$bus` avec la même interface, les concerns sont découpés en mixin + composable, on passe directement à Vuetify 4. Le dossier `poc-nuxt4/` a été supprimé le 13/12/2026 (commit `aea90906`). Ses fichiers restent consultables (`git show aea90906^:poc-nuxt4/<chemin>`) et la branche locale `poc/nuxt4` existe encore.

### Phase 2 — migration de l'application (06/12 → 13/12/2026)

| Lot | Contenu |
|---|---|
| 2.1 Socle | Dépendances Nuxt 4, `nuxt.config.ts`, plugins numérotés (`00.vuetify-locale`, `01.event-bus`, `02.axios`, `03.auth`, `04.options-head`, `05.persisted-state.client`, `06.actioncable.client`, `07.localforage.client`, `08.matomo.client`), stores Pinia (mêmes noms que Vuex), middlewares, `robots.txt` en route Nitro, ESLint plat (`@nuxt/eslint`) |
| 2.2 Routage | 101 pages `_param` → `[param]`, options de page → `definePageMeta`, `<nuxt-child>` → `<nuxt-page>`, routes orphelines (`modules/router.orphan.js`), défilement (`app/router.options.js`), layouts, `error.vue` |
| 2.3 Conversions Vue 3 | Par script (339 fichiers) : `defineAsyncComponent`, `beforeUnmount`, `$store` → Pinia, `$tc` → `$t`, `$vuetify.breakpoint` → `display`, `.theme--*` → `.v-theme--*`, `v-html` sorti des composants |
| 2.4 Concerns | `fetch()` → composable `useApiResource` (`useAsyncData`, `lazy: true`) + mixin pour `head()` ; `$fetchState.pending` → `<ressource>Pending` |
| 2.4 bis Structure | Sources dans `app/`, `static/` → `public/`, `lang/` → `i18n/locales/` (déplacements `git mv` seuls) |
| 2.5 Vuetify 4 | `eslint-plugin-vuetify` (`recommended-v4`) puis scripts et corrections à la main (709 fichiers) : variantes et tailles, couleurs, `v-img cover`, listes (`#prepend` / `#append`), steppers, tableaux, sélecteurs de date, typographie Material 3, `main.scss`, `variables.scss` |
| 2.6 Bibliothèques | Graphiques Chart.js 4, ActionCable, localforage, Matomo, PWA, vue-cropper, QR code |
| 2.7 Finitions | Lint à 0 erreur, CI inchangée (`npm ci`, `lint`, `build`), Capistrano (`.output/public/_nuxt`), PM2 en `.cjs`, `AGENTS.md` réécrit |

**Après le compte rendu des lots 2.5 à 2.7 (09 → 13/12/2026)**

- Corrections trouvées en test : 19 appels API passés de `created` à `mounted`, `OverlayForm` (`contained`), 6 `v-model` → `:active`, grille Vuetify 2 (119 classes `col-*` / `row` → props), messagerie (hauteurs, mobile), barre du bas (icône avant le libellé), lecteur vidéo, `<router-view>` → `<nuxt-page>` (barre de chargement bloquée), drawer de la carte des grimpeur·euses, onglets de `PageHeader`.
- Seuils : on garde ceux de Vuetify 4 (`md` 840, `lg` 1145, `xl` 1545 px) ; mobile sous 840 px (`mobileBreakpoint: 'md'`) ; requêtes CSS alignées sur 840 px.
- i18n : titres et descriptions des pages déplacés des blocs `i18n: {}` vers `i18n/locales/meta/` ; vue-i18n passé du mode legacy au mode composition.
- `hid` retirés des `head()` (444) ; `tsconfig.json` ajouté, `jsconfig.json` supprimé, `@types/node` ajouté.
- Sentry retiré (non utilisé). Avertissements de build corrigés : `css.devSourcemap`, `@import` Sass, `workbox`, i18n legacy.
- Dossier `poc-nuxt4/` supprimé, ses exclusions ESLint aussi ; 2 derniers avertissements de lint corrigés.
- Performance (14/12/2026) : polices Roboto de `app/assets/fonts/` passées de TTF (≈ 170 Ko chacune) à WOFF2 limité aux alphabets latins (36 à 40 Ko), avec `unicode-range` dans `main.scss`. Fait avec `pyftsubset` (fonttools + brotli) : `pyftsubset Roboto-X.ttf --unicodes="<plages de main.scss>" --layout-features='*' --flavor=woff2`. Les TTF d'origine restent dans l'historique git (commit `60f8485d`). Hors des plages (grec, cyrillique…), police sans-serif du système. Vérifié en dev (Chrome headless) : 400 et 500 chargées en WOFF2, accents couverts. Build de production vérifié le 14/12/2026 (fichiers WOFF2 hachés dans `_nuxt/`, `unicode-range` conservée, 400 et 500 chargées). Pas encore vérifié : italiques à l'écran.
- Performance (14/12/2026) : largeur d'écran au rendu serveur selon le user-agent (`app/plugins/00.vuetify-display.js`, hook `vuetify:before-create`, `ssr.clientWidth`) : téléphone 400 px, tablette 800 px (sous le seuil mobile), ordinateur 1280 px, user-agent absent 0 (comportement d'avant). Largeur transmise au navigateur par `useState` pour l'hydratation ; réponse en `Vary: User-Agent`. `layouts/default.vue` : `drawer` initialisé à `!display.mobile` dans `created` (avec un `v-model` fourni, `v-navigation-drawer` ne s'ouvre pas de lui-même). Vérifié en dev (Chrome headless, `/`, `/find/crags`, `/glossary`, non connecté·e) : aucun écart d'hydratation ; menu ouvert et barre du haut dès le rendu serveur sur ordinateur ; état final correct sur iPhone, PC, iPad (user-agent Mac, 820 px) et tablette Android en paysage (1280 px). CLS sur PC : 0,43 → 0,10 (`/`), 0,37 → 0,11 (`/find/crags`, `/glossary`) ; iPhone inchangé. Cas limites, corrigés après le chargement comme avant mais dans l'autre sens : iPad (rendu ordinateur, menu qui se ferme) et tablette Android en paysage (rendu mobile, menu qui s'ouvre). Vérifié aussi le 14/12/2026 (mêmes 4 appareils) : connecté·e sur `/` (→ `/home`), `/home`, page de salle, administration de salle, messagerie ; layout `contest` connecté·e et non connecté·e (compétitions 284 et 298, classement 284). Aucun écart d'hydratation ni erreur ; ordinateur : menu ouvert dès le rendu serveur ; layout `contest` (sans menu ni barres) inchangé, ses pages ne lisent pas `display` sauf `ContestSubscribeForm`. Build de production vérifié le 14/12/2026 : mêmes résultats, `Vary: User-Agent` présent.
- Performance (14/12/2026) : icônes en ligne. `npm run analyze` montrait que le layout par défaut chargeait sur chaque page deux fichiers contenant toutes les icônes de l'application (`mdi.js` 45 Ko et `oblyk-icons.js` 24 Ko compressés, 468 MDI et 60 Oblyk), car `@mdi/js` et `assets/oblyk-icons/index.js` sont chacun un seul module. Plugin Vite `oblyk:inline-icons`, dans le module local `modules/inline-icons.js` (chargé automatiquement depuis `modules/`) : `import { mdiX } from '@mdi/js'` (et `~/assets/oblyk-icons`, `assets/oblyk-icons`) devient `const mdiX = "M…"` ; icône inconnue = erreur de build. JS indispensable au premier affichage (ordinateur) : `/` 375 → 318 Ko, page falaise 451 → 405 Ko, page salle 510 → 477 Ko ; total client 2,16 → 2,32 Mo (icônes recopiées dans chaque fichier qui les utilise). Vérifié en production et en dev (Chrome headless, 13 pages connecté·e et non connecté·e) : aucune icône vide, aucune erreur. Une icône modifiée dans `oblyk-icons/index.js` n'est prise en compte qu'au redémarrage de `nuxt dev`.
- Ressource inexistante → 404 (16/12/2026, décision de l'utilisateur·ice : uniquement dans les concerns). Avant : erreur 500 au rendu serveur (la page se rendait avec la ressource à `null`), plantage en navigation côté client (même cause, déjà là en Nuxt 2). Fait :
  - `useApiResource` : option `notFoundError` ; sur une réponse 404 de l'API, `showError({ statusCode: 404 })` via `nuxtApp.runWithContext`. Côté client, la ressource reste « en chargement » jusqu'à `app:error:cleared` : `error.vue` est chargé de façon asynchrone et la page restait affichée pendant ce temps, rendue avec `null` (plantage, page blanche). Les 24 concerns qui utilisent `useApiResource` passent `{ notFoundError: true }` ; les pages qui l'appellent directement (`/library`, `/articles`…) ne changent pas.
  - 11 concerns qui chargent dans `mounted` (`Alert`, `Author`, `Comment`, `GymLabelTemplate`, `GymOpener`, `GymRoute`, `GymSector`, `GymSpaceGroup`, `Link`, `PlaceOfSale`, `Video`) : sur 404, `showError({ statusCode: 404 })` et promesse jamais résolue (le chargement reste en cours, même raison) au lieu de l'alerte. Rendu côté client seulement : ces URL répondent toujours 200 au rendu serveur. `ConversationConcern` laissé tel quel : la messagerie affiche déjà « Cette conversation n'existe pas… » dans son propre cadre.
  - Vérifié en dev (Chrome headless, non connecté·e) : rendu serveur 404 avec la page « introuvable » pour falaise, salle, grimpeur·euse, site, lexique, topo papier, secteur d'une falaise existante, sous-page d'une falaise absente ; navigation côté client vers falaise et salle absentes, retour vers une falaise existante, deuxième visite de la même URL absente, boutons précédent / suivant ; `/comments/999999999` et `/videos/999999999` (concerns `mounted`) : page « introuvable ». Aucune erreur JavaScript. Ressources existantes inchangées (200). Lint OK. **Non vérifié** : build de production (le serveur de dev tournait), parcours connecté·e, pages d'administration de salle.
- Mise à jour de l'application après un déploiement (16/12/2026, décisions de l'utilisateur·ice). Avant : `registerType: 'prompt'`, un message « nouvelle version » bloquait l'écran (`v-snackbar` sans fermeture dans `layouts/default.vue`) et la page restait sur l'ancien JS tant que l'utilisateur·ice ne cliquait pas. Fait :
  - Message supprimé (`layouts/default.vue` : `v-snackbar`, `readyToUpdatePwa`, `updateWorkbox()`, `reloadApp()`, `mdiGift` et le `setup ()` qui ne servait qu'à l'icône ; clés `common.pages.newVersion` et `clicToUpdate` retirées des deux fichiers de traduction).
  - `registerType: 'autoUpdate'` avec `skipWaiting` et `clientsClaim` : le nouveau service worker prend la main dès son installation. Le plugin de `@vite-pwa/nuxt` recharge alors la page de force (`window.location.reload()` dans `registerSW`, aucune option pour l'éviter) : il est désactivé (`client.registerPlugin: false`) et remplacé par `app/plugins/09.pwa.client.js`, qui appelle `registerSW({ immediate: true, onNeedReload () {} })`. `$pwa` n'existe plus. `skipWaiting` et `clientsClaim` sont écrits dans `generateSW`, car le module ne les ajoute que si son plugin est actif.
  - Détection d'une nouvelle version : `experimental.checkOutdatedBuildInterval` passé de 1 h (défaut) à 5 min. Nuxt lit `/_nuxt/builds/latest.json?<horodatage>` ; si le build a changé, le changement de page suivant fait un rechargement complet vers la page demandée (`emitRouteChunkError: 'automatic'`, défaut). Pas de rechargement immédiat (`'automatic-immediate'`) : une saisie en cours serait perdue. Coût : 12 requêtes par heure et par onglet ouvert, fichier statique de 71 octets.
  - Caches du service worker : `/_nuxt/builds/latest.json` en `NetworkOnly` (sinon chaque vérification ajoutait une entrée dans le cache des fichiers) ; caches nommés et limités (`cleanupOutdatedCaches` ne vide que le précache) : `nuxt-assets` (`CacheFirst`, 1000 fichiers, 30 jours depuis la dernière utilisation ; un build complet compte 898 fichiers dans `_nuxt/` (8,6 Mo) au 16/12/2026, 300 aurait évincé des fichiers encore utiles pour une personne qui parcourt beaucoup de sections ; les fichiers des anciens déploiements partent en premier, car Workbox évince les moins récemment utilisés), `pages` (`NetworkFirst`, 50 pages, 7 jours ; seuls les chargements complets y entrent, pas la navigation côté client). `09.pwa.client.js` supprime le cache par défaut `workbox-runtime-…`, qui n'est plus utilisé et que rien ne viderait.
  - Vérifié : lint ; build de production du 16/12/2026, `sw.js` généré lu (`skipWaiting`, `clients.claim()`, règle `NetworkOnly`, deux caches avec leurs limites) et code client lu (`onNeedReload` vide, intervalle `3e5` ms). Testé par l'utilisateur·ice avec `npx nuxt preview` : nouveau build déployé (preview arrêtée, rebuild, relancée), pas de rechargement pendant la lecture, vérification toutes les 5 minutes, rechargement au changement de page suivant avec la nouvelle version. **Non vérifié** : nettoyage de `workbox-runtime-…` dans le navigateur, application Android (TWA).
  - Pistes écartées pour l'instant : événement ActionCable `update_app` (pas de websocket pour les visiteur·euses non connecté·es, l'API refuse une connexion sans `ws_token` ; un message envoyé pendant une mise en veille est perdu) ; en-tête de l'API donnant la version minimale du front (fiable, mais à développer dans les deux dépôts).
- Fond des barres d'onglets (16/12/2026, décision de l'utilisateur·ice) : laissées transparentes, comme le veut Vuetify 4. `rounded` / `rounded-sm` retirés des `v-tabs` de `admins/championships/[championshipId]`, `admins/contests/[contestId]` et son `index`, `contests/[contestId]/[contestName]` ; `border-radius` en ligne retirés de `PublicationForm` (le `v-sheet rounded` qui l'entoure garde le fond). `GymRouteTable` et `GymLabelTemplateForm` n'avaient pas d'arrondi ; `GymAdminRoutesTabs` ne contient plus de `v-tabs` (trois boutons). Non vérifié à l'écran.
- Blancs entre balises (18/12/2026, décision de l'utilisateur·ice) : `vue.compilerOptions.whitespace: 'preserve'` dans `nuxt.config.ts`, comme en Nuxt 2.
  - Cause : Vue 3 compile par défaut en `condense`, qui supprime un blanc entre deux balises quand il contient un retour à la ligne ; Nuxt 2 le rendait par une espace. Vu en comparant la page falaise avec l'ancienne version : « 232 lignes**de** 3a à 8c » (`CragDescription.vue:45`), pastilles 218 / 1413 collées (`CragHead.vue:69`), pastilles « Voie » / « Grande voie » collées.
  - Étendue mesurée avant la correction (analyse des 950 gabarits de `app/` avec `@vue/compiler-dom`) : 5 493 blancs supprimés, dont 249 entre deux éléments en ligne sans marge (`v-btn` + `v-btn` 68, `span` + `span` 62, `v-icon` + `v-icon` 26, `v-chip` + `v-chip` 20…) dans 109 fichiers, 64 entre éléments en ligne dont l'un a une marge, 194 avec des composants à vérifier ; le reste dans des parents flex, des blocs ou du SVG, sans effet. Corriger au cas par cas avec `.space-separated` (une seule utilisation, `PublicationCard`) aurait demandé plus de 200 interventions.
  - Le rendu revient à celui de Nuxt 2 pour les blancs entre deux balises. Les blancs en début et en fin d'élément restent supprimés par Vue 3 : « le mur , 23 mètres » de Nuxt 2 (blanc en fin de `<span>` suivi de la virgule de `.span-comma::after`) reste « le mur, 23 mètres » (vérifié le 18/12/2026). La classe `.space-separated` (`main.scss`), devenue inutile, est supprimée avec sa seule utilisation (`PublicationCard`).
  - Compensations ajoutées pendant la migration, relevées en comparant avec les fichiers Nuxt 2 (marges sur des éléments en ligne séparés par un retour à la ligne ; aucun `&nbsp;` ni `{{ ' ' }}` ajouté) : `class="mx-1"` sur la pastille du milieu de `OutdoorGlobalSearch.vue:79`, `mr-1` sur les deux pastilles de `SprayWallRouteItem.vue:92` et `:104`. Avec `preserve`, l'espace et la marge s'additionnaient : les trois marges sont retirées (classes revenues à celles de Nuxt 2). Lint OK ; non vérifié à l'écran (recherche de falaise en plein écran, liste des voies d'un spray wall).
  - Vérifié en dev (Chrome headless, non connecté·e, ordinateur et iPhone) : falaise 107 et ses sous-pages publications, voies, photos, topos, liens, carte ; HTML serveur avec `</span> <span>`, rendu identique à l'ancienne version sur les trois cas ci-dessus, aucune erreur ni écart d'hydratation. Lint OK. **Non vérifié** : build de production (le serveur de dev tournait), autres pages, connecté·e.
- Titres de carte `.h2-title-in-card-title` (18/12/2026, 10 titres dans 9 fichiers) : l'icône passait à 30 px (taille par défaut de `v-icon` en Vuetify 4) et n'était plus centrée sur le texte. Essai de `text-title-medium font-weight-medium` écarté par l'utilisateur·ice (16 px au lieu de 20, moins lisible). Classe gardée, dans `main.scss` : icône fixée à 24 px ; dans un `v-card-title`, `line-height: 2rem` et `letter-spacing: 0.0125em` (valeurs du `v-card__title` de Vuetify 2). Vérifié en dev (falaise 107 et sa carte, ordinateur, comparé à l'ancienne version) : police, hauteur de ligne, interlettrage, icône (24 px, centrée), position du texte identiques. Reste un écart hors de la classe : `v-card-title` a 8 px de marge intérieure en haut (16 px en Vuetify 2), le titre est 8 px plus haut dans sa carte. Non vérifié : `GymUserAscents`, `ClimbersAround`, mobile.
- Contour des `v-btn` et `v-chip` `outlined` sans couleur (18/12/2026) : Vuetify 4 prend la couleur du texte (noir à 87 %), Vuetify 2 un gris discret (12 %). La règle de `main.scss`, qui ne visait que les boutons, couvre aussi les pastilles (50 `v-chip` outlined sans couleur sur 66) et lit le thème sur l'élément lui-même (`.v-theme--light:is(…)`) : sous un `v-theme-provider theme="dark"`, le bouton porte `v-theme--dark` mais un parent porte `v-theme--light`, et l'ancienne règle donnait un contour noir sur la photo de l'en-tête de falaise (bouton « Partager »). Exclusions : classe `text-*` (couleur de thème) et `style` contenant `color` (couleur hexadécimale ou calculée, ex. `gradeValueToColor`). Aucun bouton ni aucune pastille outlined sans couleur ne porte de classe `text-*` (vérifié sur les 285 du code). Vérifié en dev (falaise 107, topos, voies ; comparé à l'ancienne version) : contour identique à Nuxt 2, blanc à 12 % dans l'en-tête, noir à 12 % ailleurs. Non vérifié à l'écran : pastilles et boutons outlined colorés, thème sombre.
- Zone de recherche de la liste des voies (`CragRoutes.vue`, 18/12/2026) : bouton « Chercher une voie » et sélecteur de secteurs grisés, étiquette « Les secteurs » coupée en haut, bloc « Vous ne voyez pas les cotations ? » collé au sélecteur. Cause : ils étaient dans un `v-card-subtitle`, qui en Vuetify 4 est atténué (opacité 0,6), en `overflow: hidden` et en `nowrap`. Remplacé par un `v-card-text`. Vérifié en dev (falaise 107, ordinateur et iPhone, comparé à l'ancienne version) : contrôles en pleine couleur, étiquette entière, espace avant le bloc des cotations rétabli. Lint OK. Même correction dans `IndoorSubscriptionCard.vue` (pastilles d'état et liste des salles) : `v-card-text`, et `text-medium-emphasis` sur les deux `<small>` pour garder le gris du `v-card__subtitle` de Vuetify 2. Lint OK ; non vérifié à l'écran (administration de salle, abonnements indoor, compte administrateur nécessaire).
- Bouton « ⋮ » des vignettes photo (`PhotoThumbnail.vue`, 18/12/2026) : noir sur la photo malgré `theme="dark"` (blanc en Nuxt 2 avec `dark`). `class="text-white"` ajouté. Vérifié en dev connecté·e (falaise 107, photos) : icône blanche ; lint OK. Même défaut sur le nombre de « j'aime » de `LikeBtn` avec `dark` (noir sur la photo, le cœur était blanc) : `text-white` quand `dark` est passé (utilisé aussi par `ArticleHead`). Vérifié en dev connecté·e (2ᵉ vignette, 1 « j'aime ») : « 1 » blanc. À vérifier, même construction (`theme="dark"`, `variant="text"`, sans couleur) : `OblykCarousel.vue:31`, `OblykVideo.vue:62, 76, 96, 106`, `FriendAscents.vue:153`.
- `v-card-title` avec `v-spacer` (18/12/2026) : le `v-card-title` de Vuetify 4 n'est plus en flex, le `v-spacer` ne poussait plus le bouton à droite. `d-flex` ajouté sur les 8 titres concernés (analyse des gabarits : `v-card-title` sans `d-flex` dont un enfant est un `v-spacer` ou porte `ml-auto` / `mr-auto` / `ms-auto` / `me-auto`) : `ContestCategoryCard`, `ContestWaveCard`, `ContestTombola`, `CragMapEditForm` (4), page carte d'une falaise. Il n'en reste aucun. Vérifié en dev connecté·e (carte de la falaise 107) : titre à gauche, bouton « Modifier les éléments de la carte » à droite sur la même ligne ; lint OK. Non vérifié à l'écran : les 7 autres (administration de compétition, édition de la carte).
- Marge de la carte des sites d'un topo papier (18/12/2026) : `<v-sheet color="my-4">` sur la page d'un topo (`guide-book-papers/[…]/index.vue`). Vuetify 2 transformait cette fausse couleur en classe `my-4`, Vuetify 4 en fait `bg-my-4` (sans effet) : marges perdues, carte « Commentaires » collée au tableau. Remplacé par `class="my-4"`, seul cas dans l'app. Vérifié en dev (topo 3) : marges 16 px, 16 px entre le tableau et les commentaires ; lint OK.
- Alternatives d'un topo papier (18/12/2026) : le `v-row class="mt-1 mb-10"` sous chaque site (`guide-book-papers/[…]/alternatives.vue`) comptait sur le padding des colonnes de Vuetify 2 ; couvertures et texte « Aucun autre topo » collés à la carte du site (4 px au lieu de 16). Passé en `mt-4 mb-12`. Vérifié en dev (topo 3) : 16 px sous la carte, 48 px avant le site suivant (52 px avant) ; lint OK. Laissé tel quel : carte `CragSmallCard` plus haute de 5 px (titre de liste Vuetify 4).
- Tableau des sites (`CragsTable`), décision du 18/12/2026 : laissé tel quel. L'en-tête de `v-table` reste au style Vuetify 4 (14 px, graisse 500, noir ; Vuetify 2 : 12 px, gras, gris ; icônes 18 px au lieu de 16), et le tableau d'un topo de 13 sites déborde de 10 px en 1280 px (défilement horizontal dans la carte).
- Bloc Contact d'une salle (`GymContact.vue`, 18/12/2026) : texte des lignes (site, ville, adresse) en 16 px normal au lieu de 13 px demi-gras, car le titre d'une ligne de `v-list` compacte n'est plus réduit en Vuetify 4. Bloc refait par l'utilisateur·ice (commit `8a0b0b4a`) au lieu de reproduire l'ancien rendu : plus de `v-list`, une ligne `d-flex align-center` par information (icône puis contenu en `ml-3`, `mt-2` entre les lignes), boutons « Voir sur la carte », « Voir le numéro de téléphone » et « Voir l'e-mail » en `color="indoor" variant="tonal"` (noirs auparavant), « Aucune information » en `<small class="text-disabled">`, bloc Réseau en `mt-4`. Vu en dev connecté·e (salle 3, ordinateur et iPhone).
- Bouton « Ajouter une croix … » de la barre du haut (`AppBar.vue`, connecté·e, 18/12/2026) : seule l'icône s'affichait, le texte était transparent. `color="rgba(0,0,0,0)"` colorait le fond en Vuetify 2 ; en Vuetify 4 (variante `text`), il colore le texte en style inline, que la règle `.add-cross-btn { color: black }` ne peut pas remplacer. Prop retirée (le fond de la variante `text` est déjà transparent). Vérifié en dev connecté·e (salle 3, ordinateur, thème clair) : texte noir, icône blanche sur rond noir, menu « Une croix outdoor / indoor » inchangé. Thème sombre non vérifié à l'écran (texte à la couleur du thème, comme en Nuxt 2). Lint OK.

## 3. Reste à faire

Par ordre de priorité.

1. **Contrôle visuel par l'utilisateur·ice**, impossible à vérifier par script :
   - espacements verticaux : 28 `<p>` devenus `<div>`, titres, paragraphes et listes (le reset de Vuetify 2 n'est repris qu'en partie) ;
   - position des 18 `v-btn` dont `location` a été retiré ;
   - interrupteurs, cases et curseurs en `primary` (`defaults` dans `nuxt.config.ts`) ;
   - fils d'Ariane (39 pages) ; menu de gauche en clair et en sombre ; tailles de la typographie Material 3 ;
   - voile d'envoi dans un formulaire en fenêtre ou en carte (spinner centré) ;
   - champs de recherche (globale, carte) ; couleur de l'élément actif du menu ;
   - `PageHeader` en mobile et sur les autres en-têtes (utilisateur·ice, secteur, topo papier).
   - écarts relevés le 18/12/2026 en comparant la falaise 107 avec l'ancienne version, à trancher : bouton « Voir sur la carte » de `CragHead` blanc au lieu de noir (même `color="primary"`, l'ancien avait `dark`) ; libellé « Temps d'approche » (écrit en dur en Nuxt 2) devenu « Temps de marche » (`components.crag.walkingTime`) ; noms des voies devenus des liens `/crag-routes/…` dans la liste ; changements de style Vuetify 4 à valider (boutons et onglets sans majuscules, onglet actif en pastille, pastilles avec contour, menu de gauche plus espacé, libellés de la barre du bas plus petits sur mobile).
   - écarts relevés le 18/12/2026 sur la page d'un topo papier (topo 3), à trancher : bouton « Ajouter un site » (`GuideBookPaperCrags`, connecté·e) sans `color="primary"` (retiré à la migration, voulu ?).
   - cases à cocher avec `description` (ex-`hint`) : espacement des `mt-n1` de `ContestForm` et `mb-5` de `GymSpaceForm` ; `ContestSubscribeForm` (case Vertical Series) : vérifier que `hide-details` masque bien la `description` une fois connecté·e avec « enregistrer » coché.
2. **Décisions en attente**
   - Paramètres d'URL optionnels : en Nuxt 2, un paramètre `_param` sans `index.vue` voisin était optionnel et l'URL incomplète affichait la page sans sa ressource. En Nuxt 4, ces URL répondent 404 : 63 cas relevés le 16/12/2026 sur le serveur de dev (listes `/crags`, `/gyms`, `/climbers`, `/areas`, `/photos`, `/videos`… ; identifiant sans nom `/crags/1`, `/gyms/1`, `/areas/1`, `/articles/1`… ; sous-pages `/crags/1/x/sectors`, `/gyms/1/x/contests`, `/gyms/1/x/spaces/1`…). Aucune n'est construite par l'application (liens issus de `app_path`). Recommandation : garder les 404 ; à confirmer.
3. **Tests navigateur pas encore faits**
   - Bibliothèques (lot 2.6), à faire sur un build de production : cache IndexedDB des voies (2ᵉ ouverture d'une voie sans appel API), manifeste et service worker, recadrage des vignettes, QR code, Matomo (une requête par page, rien si refus). Mise à jour après déploiement : testée le 16/12/2026 (voir §2).
   - i18n en mode composition : changement de langue (textes de l'app et de Vuetify, cookie après rechargement), premier affichage en anglais, langue choisie à l'inscription, premier jour de la semaine en anglais, pluriels, message HTML (suppression de compte), nom du mois dans `SprayWallForm`, absence de nouveaux avertissements `[intlify]`.
   - `<head>` mis à jour à la navigation côté client (depuis le retrait des `hid`).
   - Corrections non vues à l'écran : barre de chargement de `/home/favorites/*` et `/home/community/*`, drawer de `/maps/climbers` (ouverture, superposition, mobile), boîte « Tombola » d'un classement, lecteur vidéo (thème sombre, mobile, plein écran, iPhone), groupes de marqueurs de la carte (`@use` Sass), sourcemaps CSS en dev.
   - Dans l'IDE : résolution des imports `~/…` et `@/…` sans `jsconfig.json`, disparition des variables de concern « unresolved ».
4. **Parcours impossibles avec les données locales** : modification d'un·e ouvreur·se, impression des étiquettes (fichiers ActiveStorage absents de l'API locale), enregistrement réel des formulaires, éditeurs 3D, tracé de prises, éditeur de spray wall, bouton « Répondre » d'un commentaire, `ascents/outdoor/new` avec `crag_id` et `crag_route_id`, vraie conversation de messagerie, favoris, abonnements, galeries photo.
5. **Déploiement serveur**, à ne faire qu'avec l'utilisateur·ice :
   - unités systemd `oblyk-app@<port>` : démarrage par `node .output/server/index.mjs` avec `PORT=%i` (et `NITRO_HOST` si besoin), après le build sur le serveur ;
   - nginx : vérifier le chemin de `/_nuxt/` si les fichiers client sont servis depuis `shared/_nuxt` (tâche `publish_assets`) ;
   - `assetlinks.json` : avant le premier déploiement, déplacer `shared/static/.well-known/` vers `shared/public/.well-known/` (sinon Capistrano échoue), puis vérifier que `/.well-known/assetlinks.json` répond ;
   - `.env` de production : les `VUE_APP_*` sont lues au build ; retirer les `VUE_APP_SENTRY_*` (local, staging, production ; sans effet si elles restent) ;
   - service worker : `public/sw.js` (ancien service worker Nuxt 2, ignoré par git, jamais déployé) supprimé le 13/12/2026. Au premier passage après la mise en prod, le nouveau `/sw.js` remplace l'ancien (même adresse, même portée) et prend la main tout de suite (`autoUpdate`, sans message ni rechargement). Le cache `oblyk-prod-precache-v2-…` est supprimé à l'activation ; `oblyk-prod-runtime-…` ne l'est pas (inutilisé, ne prend que de la place ; `09.pwa.client.js` ne supprime que `workbox-runtime-…`) : décider s'il faut le nettoyer, et le vérifier en production ;
   - `/_nuxt/builds/latest.json` doit répondre sans cache intermédiaire (vérifié toutes les 5 minutes par chaque onglet) ; idéalement servi par nginx plutôt que par Node, comme le reste de `/_nuxt/` ;
   - règle de déploiement pour l'API : un onglet peut rester jusqu'à 5 minutes, et plus s'il ne change pas de page, sur l'ancien front. Une modification de l'API doit rester compatible avec le front précédent : ajouter un champ avant que le front s'en serve, ne le retirer qu'au déploiement suivant celui du front qui ne s'en sert plus ;
   - avant de déployer, vérifier qu'aucun cache HTTP ne sert les pages sans tenir compte du user-agent depuis que le rendu dépend du user-agent (`00.vuetify-display.js`, réponse en `Vary: User-Agent` : vérifier que nginx et tout cache placé devant la respectent).
6. **Performance, reportée (décision du 14/12/2026 : ce qui touche à l'API se fera plus tard)** :
   - rendu serveur : `OblykApi.js` appelle l'API par son URL publique (`AppEnv.apiUrl`), même côté serveur. Piste : une URL interne côté serveur (nouvelle variable `VUE_APP_*`) et un agent HTTP qui garde la connexion ouverte ;
   - données de page : `useAsyncData` recopie toute la réponse API dans le HTML (`/library` : 229 Ko). Piste : `pick` / `transform`, ou réponses API plus légères.
7. **Fin de migration** : supprimer le compte de test local (identifiants gardés hors dépôt). Son mot de passe reste dans l'historique git (commit `3adf04f3`, local seulement à cette date) : en tenir compte avant de pousser. Ensuite, commit et fusion par l'utilisateur·ice.

## 4. Règles pour continuer la migration

Les conventions du code (structure, API, concerns, Pinia, icônes, i18n, CSS, SSR) sont dans `AGENTS.md` : c'est la référence. Ci-dessous, les règles de travail et les règles techniques propres à la migration.

### Façon de travailler

- **Git** : ne jamais commiter, pousser ni déployer ; l'utilisateur·ice s'en charge.
- **Demander avant** d'écrire du code, d'ajouter, retirer ou mettre à jour une dépendance, de lancer une commande destructive. Ne jamais modifier `package-lock.json`, `.nuxt/`, `.output/`, `node_modules/` à la main.
- **Node 24** : le shell démarre en Node 12. Avant `npm` : `export PATH=$(ls -d ~/.nvm/versions/node/v24*/bin | head -1):$PATH`.
- **Ne pas lancer `npm run build` pendant que `nuxt dev` tourne** : les deux écrivent dans `.nuxt/`.
- **Après chaque changement** : `npm run lint` (ou `npx eslint <fichiers>`), et `npm run build` pour un changement de configuration ou de dépendance.
- **Vérifier en dev et en production** : un build de production qui passe ne garantit pas que la page marche en dev (Vite sert les modules tels quels), et inversement.
- **Tester connecté·e et non connecté·e** : plusieurs défauts n'apparaissaient qu'avec un compte (store lu dans `beforeCreate`, pages d'administration).
- **Port 4500 seulement** : sur un autre port, l'API locale répond `Access-Control-Allow-Origin: *`, que le navigateur refuse pour une requête avec identifiants.
- **Arrêter un serveur lancé pour un test par son identifiant de processus**, jamais « le processus sur le port X » (le serveur de l'utilisateur·ice a déjà été arrêté ainsi).
- **Anomalies** : signaler et documenter tout défaut trouvé (même hérité de Nuxt 2), ne jamais le corriger sans le dire. Distinguer « lié à la migration » et « déjà là en Nuxt 2 ».
- **Ce fichier** : à chaque correction, noter la cause, ce qui est fait, ce qui est vérifié et ce qui ne l'est pas. Mettre à jour §1 et §3.

### Méthode de test automatisé

Les scripts étaient dans un dossier temporaire de la session : ils sont perdus. Pour les refaire :

- `puppeteer-core` (installé avec `fuite` sous `~/.nvm/versions/node/v16.14.0/lib/node_modules/fuite/node_modules/`), lancé avec Node 24 sur `/usr/bin/google-chrome` en `headless: 'new'`, contre le serveur de dev de l'utilisateur·ice (lecture seule).
- Connexion : ouvrir `/sign-in`, taper dans `form input[type=email]` et `form input[type=password]` (le premier `input` est un piège anti-robot caché), Entrée, attendre 5 s.
- Recueil : `page.on('console')` avec les types `error`, `warn` **et** `warning`, `pageerror`, réponses HTTP ≥ 500. Ignorer `intlify`, `definePageMeta` / `NUXT_E1007`, `preload`, WebGL, `used as a key` (localforage).
- Écart d'hydratation : récupérer le HTML serveur (`fetch` avec les cookies du navigateur) et le comparer au DOM final. Défaut visuel : capture d'écran.
- Pièges : `curl` demande `-g` pour les crochets des chemins ; une capture faite après des clics peut montrer une autre page ; ne pas demander tous les modules `.vue` au serveur Vite (il compile des fichiers morts et affiche leurs erreurs dans le panneau Nuxt).
- **Service worker en production** : dans Chrome headless, il refait les navigations avec le user-agent par défaut de Chrome (ordinateur Linux), pas celui donné par `setUserAgent`. Pour un test qui dépend du user-agent, appeler `page.setBypassServiceWorker(true)` (sinon un iPhone reçoit le rendu ordinateur ; artefact du test, pas un défaut de l'application).
- **Tester un nouveau déploiement avec `npx nuxt preview`** : arrêter la preview avant de relancer `npm run build`, puis la relancer. Un build fait sous une preview qui tourne remplace `.output/server/` : le processus en cours cherche des fichiers qui n'existent plus (`ERR_MODULE_NOT_FOUND`, erreur 500) et sert encore l'ancien HTML.
- **Comparaison avec l'ancienne version** (depuis le 18/12/2026) : l'application Nuxt 2 tourne sur le port 4501 (copie dans `../oblyk-app-nuxt-2`, branche `master`), la nouvelle sur 4500, avec la même API locale. Captures pleine page des deux versions (animations coupées, 2,5 s après `networkidle2`), assemblées côte à côte avec ImageMagick (`convert … +append`) ; relevé du texte, des liens, des titres (position, taille, police) et des onglets. Non connecté·e seulement : l'API refuse les requêtes avec identifiants venant du port 4501. Les blocs chargés au défilement restent en squelette dans les deux versions.
- **Un parcours de pages ne remplace pas les tests à la main** : il n'ouvre ni boîte de dialogue, ni menu, ni formulaire.

### Règles techniques propres à la migration

- **Concerns** : chaque composable décompose `useApiResource` puis renvoie ses clés en clair (`const { gym, gymPending, gymError, refreshGym } = useApiResource('gym', …)` puis `return { gym, gymPending, gymError, refreshGym }`). Jamais de `return useApiResource(…)` ni de `...useApiResource(…)` dans un `setup()` : l'IDE ne voit plus les variables.
- **`head()`** : fourni par le plugin `04.options-head.js` (mixin global qui appelle `useHead`). Ne pas utiliser `defineNuxtComponent`, qui ne lit pas le `head()` des mixins.
- **`definePageMeta`** se place dans le `<script>` classique, juste avant `export default`. Pas de `<script setup>` dans une page à concern : il écraserait le `setup()`.
- **Pages imbriquées** : toujours `<nuxt-page>`, jamais `<router-view>` (la barre de chargement ne se termine jamais).
- **Pinia** : dans `beforeCreate` ou `data ()`, appeler `useXxxStore()` directement ; les `computed` (`mapStores`) n'existent pas encore.
- **Appels API** : dans `mounted`, pas dans `created` (sinon l'appel part aussi au rendu serveur et peut provoquer un écart d'hydratation).
- **Objets non réactifs** : objets Three.js et Leaflet marqués `markRaw` (ou rangés sur `this` sans être déclarés dans `data()`). Avant `structuredClone`, `localforage` ou une API du navigateur : `toRaw(…)`.
- **Blancs dans les gabarits** : compilés en `whitespace: 'preserve'` (`nuxt.config.ts`) ; un retour à la ligne entre deux éléments en ligne donne une espace, comme en Nuxt 2. Ne pas repasser en `condense` sans traiter les quelque 250 cas qui en dépendent.
- **Gabarits** : pas de commentaire en tête de `<template>` (Vue 3 crée alors un fragment et `$el` devient un nœud vide). Pas de composant Vuetify de type bloc (`v-chip`, `v-avatar`, `v-img`, `v-card`, `v-row`…) dans un `<p>` : utiliser une `<div>`.
- **Seuils d'affichage** : lire `$vuetify.display.thresholds` (ou `display.mobile`), ne pas recopier 960 / 1264 / 1904 (valeurs de Vuetify 2). Mobile = sous 840 px.
- **Mise en page Vuetify** : l'ordre des éléments de mise en page compte (`:order` sur `v-navigation-drawer` : `-1` pour le menu, `-2` pour un drawer qui doit passer au-dessus de tout). Un drawer `temporary` ouvert par un paramètre d'URL a besoin de `disable-route-watcher`.
- **Grille** : props `cols` / `sm` / `md` / `lg` / `xl` sur `v-col`, jamais les classes `col-*` / `row`. Ajouter `cols="12"` quand seule une taille par point de rupture est donnée.
- **Espacements de la grille** : la grille Vuetify 4 repose sur `gap` (24 px par défaut) : `v-row` n'a plus de marge négative et `v-col` n'a plus de padding. Valeurs par défaut de Vuetify 4, sauf le padding de `v-container` ramené à 10 px (`$container-padding-x` dans `app/assets/variables.scss`). Jamais de padding sur `v-col` pour régler la gouttière (il s'ajoute au `gap`) : `density="comfortable"` (16 px) ou `density="compact"` (8 px) sur `v-row`, `no-gutters` (0), ou `:gap="[x, y]"` / `:gap-lg` pour des valeurs horizontales et verticales différentes. Pas de `ma-0` / `mx-0` sur `v-row`, ni de `pa-0` / `pt-0` / `pb-0` sur `v-col` (sans effet). Pour aligner verticalement des colonnes : `align="center"` sur `v-row` ou `align-self-center` sur `v-col`, pas de `pt-*`.
- **`ml-auto` / `mr-auto` / `v-spacer`** : poser `d-flex` sur le parent direct (`v-card-title` et le contenu de `v-list-item` ne sont plus en flex) ; dans un `v-list-item`, utiliser `#append`.
- **Prop `color`** : uniquement une couleur (thème, nom ou code). Une classe passée par `color` (ex. `color="my-4"`) devient `bg-my-4` en Vuetify 4 et ne fait rien : utiliser `class`.
- **CSS** : commentaires `/* … */` seulement. Le CSS hors couche l'emporte toujours sur les utilitaires Vuetify : pas de règle d'élément globale hors de la couche `vuetify-core`, et attention aux marges scopées qui écrasent `mr-*`. Pas de `<style>` non scopé qui vise `body` dans une page (en dev, Vite l'applique partout).
- **i18n** : `$t(clé, nombre)` pour les pluriels (`$tc` n'existe plus) ; `@` dans un message s'écrit `{'@'}` ; titres et descriptions sous `meta.*` dans `i18n/locales/meta/` ; pas de bloc `i18n: {}` local ; toute clé dans `fr-FR.js` et `en-US.js`.

## 5. Points d'avertissement

### Ce que Vuetify 4 / Vue 3 change (à vérifier d'abord quand un écran est « bizarre »)

- `v-list-item` en grille : seuls `#prepend` / `#append` se placent sur les côtés, le reste s'empile.
- Slots `#item`, `#chip`, `#selection` des sélecteurs : `item` est directement l'objet de la liste (plus de `item.raw`).
- `v-breadcrumbs` lit `title` / `disabled` (plus `text` / `disable`).
- `v-card-subtitle` atténué (opacité 0,6), en `overflow: hidden` et `nowrap` : pas de boutons ni de champs dedans (étiquettes coupées, contrôles grisés), utiliser `v-card-text`.
- `v-theme-provider` ne rend aucun élément sans `with-background` : sur une photo, ajouter `text-white`.
- `theme="dark"` sur un `v-btn` `variant="text"` ne l'éclaircit pas : le bouton hérite la couleur du texte de son parent (noir en thème clair). Sur une photo, ajouter `text-white`.
- Plus de reset CSS ni de police par défaut : le reset des blocs de texte et la police Roboto sont posés dans `main.scss`.
- Liens (`<a>`, `<nuxt-link>`) sans couleur : Vuetify 2 les colorait avec la couleur de thème `anchor` (= `primary`). Remis par la couleur de thème `anchor` (`nuxt.config.ts`, réglable en clair et en sombre) et une règle `a` dans la couche `vuetify-core` de `main.scss`.
- Typographie Material 3 (`text-headline-small`, `text-body-large`…) : `headline`, `subtitle-1`, `caption`… n'existent plus.
- Taille par défaut de `v-icon` : `1.5em` de la police du parent (24 px fixes en Vuetify 2), donc plus grande dans un titre (30 px dans un texte de 20 px). Fixée à 24 px dans `.h2-title-in-card-title` (`main.scss`).
- `location` sur un `v-btn` = position décalée ; `<img>` dans un `v-avatar` à sa taille naturelle (règle ajoutée dans `main.scss`).
- Contrôles de sélection gris par défaut (remis en `primary` par `defaults`) ; icônes de début d'élément atténuées ; boutons icône en relief par défaut (`variant="text"`).
- `v-img` en `contain` par défaut (Vuetify 2 recadrait : `cover`).
- `v-overlay` : contenu téléporté, `$el` est un nœud commentaire → `contentEl`.
- `v-intersect` : le gestionnaire reçoit `(isIntersecting, entries, observer)`.
- `v-checkbox` : le texte d'aide passe par `description` (plus `hint`), toujours affiché (plus besoin de `persistent-hint`). 11 cases converties le 13/12/2026 (`ContestCategoryForm`, `ContestForm`, `ContestSubscribeForm`, `GymRolesInput`, `GymSpaceForm`).
- `v-tabs` et `v-tabs-window` sans fond (laissés transparents, décision du 16/12/2026) ; `v-tabs-window` n'a pas de prop `bg-color`.
- Liens du routeur : un lien non exact n'est actif que pour ses routes enfants, pas pour tout chemin qui commence par le sien (vue-router 4).
- Vue 3 compile par défaut en `whitespace: 'condense'` (blanc avec retour à la ligne entre deux balises supprimé) : remis en `preserve` le 18/12/2026.
- Vue 3 : `v-once` dans une liste rendue côté client provoque des écarts d'hydratation ; `$route` d'un layout peut être périmé pendant une transition (`$router.currentRoute.value`) ; un `watch` sur un tableau ne voit pas `push` / `splice` sans `deep: true` ; `class` / `style` passés à un composant font partie de `$attrs`.

### Changements de comportement à connaître

- `DatePickerInput` : la date n'est envoyée qu'au clic sur OK ; « Annuler » restaure la valeur précédente. `DateOfBirthInput` s'ouvre sur l'année.
- PWA : plus de message « nouvelle version ». Après un déploiement, la page ouverte garde l'ancien JS ; au plus tard 5 minutes après, le changement de page suivant recharge la page sur la nouvelle version. Un rechargement manuel donne tout de suite la nouvelle version.
- Les boutons et pastilles `outlined` sans couleur ont une bordure discrète (y compris les 7 `outlined` seuls, à bordure pleine en Vuetify 2).
- Squelettes `type="list"` (vides en Vuetify 2) : 3 lignes affichées.
- `BestTimesTable` : courbe en segments droits ; ce graphique et `DivisionAndAttemptRoutesTable` ne sont plus animés (intention du code, ignorée en Chart.js 2).
- Mobile sous 840 px (sous 960 px en Nuxt 2) ; les props `md` / `lg` / `xl` basculent plus tôt qu'en Nuxt 2.
- Onglet actif de `PageHeader` : calculé sur le chemin, en pastille tonale sans barre.
- Modification d'une croix en falaise : le formulaire s'affiche (il ne s'affichait jamais en Nuxt 2).

### Anomalies connues, non corrigées

- Décalages de mise en page restants (CLS, vus le 14/12/2026, déjà là avant) : sur l'accueil, les blocs `home-boxes` disparaissent après le chargement et le contenu du menu (`AppDrawer`) se décale d'environ 270 px ; sur `/find/crags`, les cartes à `v-img` changent de taille au chargement des images (CLS 0,27 sur iPhone) ; `/glossary` : 0,40 sur iPhone ; connecté·e, `/home` : 0,33 sur iPhone, 0,14 sur PC ; classement de compétition (`contests/rankers/…`) : 0,10 à 0,17 sur tous les appareils.
- `/videos/1` et `/comments/1` plantent quand l'API ne renvoie pas d'auteur·ice ; `videos/[videoId]/index.vue:47` reconstruit le lien `/climbers/…` au lieu d'utiliser `app_path`.
- `routes/index.vue` d'une falaise : le titre lit `crag.regions` (région vide). Page ville : `count: town.crag_count_around` au lieu de `town.crags.crag_count_around`. Description de Climb Up Istres : `{region}` vide (donnée absente de l'API).
- `channels/Cable.js` : l'observateur `'this.$auth.loggedIn'` ne se déclenche jamais ; ActionCable ne suit pas la connexion ou déconnexion en cours de session.
- `getHtmlPopup(feature)` appelé avec un seul argument dans `MapInput` et `ApproachForm` : popups GeoJSON vides.
- `circleProperties.dashArray.toString()` plante si un parent ne fournit pas `dashArray` (`LeafletMap`).
- Sur mobile, ouvrir directement `/home/messenger/new` affiche la liste (comme en Nuxt 2).
- `OblykVideo` : « plein écran » avant la première lecture vise une `<video>` encore masquée.
- `bg-green-darken-5` (page de compétition) : nuance inexistante, sans effet.
- `LocalityUserFilter` modifie l'objet reçu en `v-model` ; `AscentFiltersForm` ne lit jamais sa valeur ; `CombinedRakingTypeInput.vue` (faute dans le nom).
- Prise cachée du spray wall : dépend de la branche API `devel/spray-wall-improvment` (non fusionnée).
- Clés i18n inutilisées depuis la suppression de `SettingFeed` (`components.feed.settings.*`…) ; `VUE_APP_EXHIBITION_GYM` dans `.env.example`, lue nulle part.
- `npm audit` : vulnérabilités dans les outils de build, non examinées.
- `/library` : 229 ko de données transmises au navigateur (`NUXT_E8006`, déjà le cas en Nuxt 2).

### Contournements à retirer un jour

- Plugin Vite `oblyk:css-dev-sourcemap` (`nuxt.config.ts`) : à retirer quand Nuxt ne passera plus `css.devSourcemap` à Vite.
- `channels: Channels.channels` déclaré directement dans `layouts/default.vue` et `layouts/contest.vue` : contournement d'un bug d'`actioncable-vue` 3.1.2 (les canaux d'un mixin ne sont pas lus).
- Plugin `00.vuetify-locale.js` : garde les traductions propres à Vuetify. L'adaptateur i18n de `vuetify-nuxt-module` chercherait des clés `$vuetify.*` absentes de nos fichiers.
- `@mdi/js` gardé en v6 : la v7 renomme des icônes.

### Bruit de développement, sans effet en production

- `definePageMeta is a compiler macro… cannot be called at runtime` (`NUXT_E1007` / `NUXT_E1001`) sur chaque page.
- `Component <Anonymous> is missing template` / `Non-function value … default slot` : `<client-only>` dans un composant à hydratation différée (`AppDrawer`, `CragsTable`).
- `… used as a key, but it is not a string` (localforage, identifiants de voies numériques).
- Images `preload` non utilisées (`oblyk-og-image.jpg`, `user-default-banner.jpg`).
- « Avoid app logic that relies on enumerating keys on a component instance ».
- La pastille Nuxt DevTools ajoute 24 px de défilement aux pages en pleine hauteur ; `vuetify.settings.scss` est chargé deux fois.
- Première page après l'ajout de `chart.js` : `"linear" is not a registered scale` (réoptimisation de Vite).
- Le panneau d'erreurs Nuxt garde d'anciennes erreurs jusqu'au redémarrage de `nuxt dev`.
