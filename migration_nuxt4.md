# Migration Nuxt 2 / Vue 2 → Nuxt 4 / Vue 3

Fichier de suivi : décisions, lots réalisés, anomalies trouvées et tests navigateur à faire.

## Décisions (validées le 06/12/2026)

- `$axios` et `$auth` recréés en Nuxt 4 avec la **même interface** (`loggedIn`, `user`, `fetchUser`, `logout`, `loginWith`, `refreshTokens`, `$storage.getUniversal`) pour ne pas toucher aux ~500 fichiers qui les utilisent. Plugin auth maison, pas `@sidebase/nuxt-auth`.
- On **garde l'Options API**. Seules les concerns qui font `fetch()` passent en composables appelés dans `setup()` (`useAsyncData`).
- Bus `$root` remplacé par `this.$bus` (lot 1.1).
- Vuetify 3 migré avec `eslint-plugin-vuetify` (correction automatique), puis à la main domaine par domaine.
- i18n v10 en `legacy: true` au départ (blocs `i18n: {}` des composants conservés).
- Pinia dès la migration, Leaflet utilisé directement (sans `vue2-leaflet`).
- Phase 1 (préparation) faite sur Nuxt 2 et fusionnable dans `master` au fil de l'eau.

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
