# AGENTS.md — Oblyk App

Front-end of [Oblyk](https://oblyk.org), a community-driven, open-data website dedicated to climbing (crags, routes, gyms, logbook, partner search, contests, spray walls…).
This repository contains **only the web application**; the Rails API lives in [oblyk-api](https://github.com/oblyk/oblyk-api).

## Stack

- **Nuxt 2** (`nuxt ^2.18`, SSR, universal mode) + **Vue 2** + **Vuex**
- **Vuetify 2** (tree-shaking, variables in `assets/variables.scss`, options in `vuetify.options.js`)
- Icons: `@mdi/js` (SVG path imports, no webfont)
- `@nuxtjs/auth-next` (`local` strategy, `refresh` scheme), `@nuxtjs/axios`, `@nuxtjs/i18n`, `@nuxtjs/pwa`, `@nuxtjs/localforage`, `@nuxtjs/sentry`, `nuxt-matomo`
- Maps: Leaflet / `vue2-leaflet` (+ markercluster, editable); 3D: `three`; charts: `chart.js` 2 / `vue-chartjs` 3
- Real time: ActionCable (`actioncable-vue`, see `channels/`)
- Dates: `luxon`; Markdown: `marked`; JSON:API responses deserialized with `jsona`
- Node: **24.x** (`.nvmrc` = `24.16.0`, `engines` in `package.json`)

## Rules

- **Never commit** changes unless the user has explicitly asked for it.
- **Never push** to a remote repository unless the user has explicitly asked for it.
- **Never deploy** (to staging or production) unless the user has explicitly asked for it.
- **Never run destructive or irreversible commands** without explicit permission: `rm -rf`, force-push, or deleting production/staging data from the console.
- **Never commit secrets** (e.g. `.env`); use `.env.example` as a template.
- **Never add, remove or update dependencies** (Gemfile/nm) without
  explicit permission; lock files must only be modified by bundler/yarn.
- **Never manually edit generated files**: `dist/`, `.nuxt/`, `node_modules/`, `log/`.
- **Always ask for permission before writing code or creating files**.

## Commands

```bash
npm install
npm run dev        # dev server (port VUE_APP_OBLYK_APP_PORT, 4500 by default)
npm run lint       # ESLint on .js and .vue — must pass (checked in CI)
npm run build      # production build (checked in CI)
```

With Docker: `make install`, `make dev`, `make lint` (see `Makefile`).

There are **no automated tests**. CI (`.github/workflows/PR.yml`) only runs `npm ci`, `npm run lint` and `npm run build`. After a change, run at least `npm run lint` (or `npx eslint <files>`).

Configuration: copy `.env.example` to `.env`. All variables are prefixed with `VUE_APP_` and read through `process.env` (API, cable, Matomo, Mapbox, Sentry, maintenance, staging…). Never commit `.env`.

## Project structure

| Directory | Role |
|---|---|
| `pages/` | Nuxt routes (file-based routing, `_id`, `_slug` params) |
| `components/` | Components, organized by domain (`crags/`, `gymRoutes/`, `sprayWalls/`, `contests/`…). `forms/` = reusable inputs, `ui/` = small generic components, `layouts/` = header, footer, alerts, skeletons |
| `concerns/` | **Page** mixins: resource loading (`fetch`), `head()`/SEO tags, specific i18n messages (e.g. `CragConcern`, `GymConcern`) |
| `mixins/` | Utility mixins (`FormHelpers`, `DateHelpers`, `GradeMixin`, `ImageVariantHelpers`, `LoadingMoreHelpers`…) as named exports |
| `models/` | Domain classes extending `ActiveData` (`path`, `className` getters, display helpers) |
| `services/oblyk-api/` | Oblyk API access (see below) |
| `services/osm-nominatim/` | OpenStreetMap geocoding |
| `store/` | Vuex modules (`oblykEnvironment`, `notification`, `appSnackbarPusher`, `likes`, `theme`…); `persisted-state.client.js` persists part of it |
| `channels/` | ActionCable channel definitions |
| `plugins/` | `axios.js` (token refresh on 401, redirects on 403), ActionCable, persisted state |
| `middleware/` | `maintenance` (global), `admin`, `gymAdmin` |
| `modules/router.orphan.js` | Moves child pages marked `meta: { orphanRoute: true }` up to root routes |
| `lang/` | `fr-FR.js` and `en-US.js` translations |
| `layouts/` | `default`, `blank`, `contest`, `print`, `error` |
| `config/`, `Capfile`, `Gemfile` | Capistrano deployment (build on server, rolling restart of systemd `oblyk-app@<port>` units) |

## Conventions

### Code style

- ESLint `@nuxtjs` + `plugin:nuxt/recommended`: 2 spaces, no semicolons, single quotes, space before function parentheses (`data () {`), LF, final newline.
- `vue/no-v-html` is disabled (used for rendered Markdown).
- Components in PascalCase in file names, kebab-case in templates (`<crag-page-header>`).
- **No component auto-import** (`components: false`): every component must be explicitly imported and declared in `components: {}`.
- Imports use the `~/` alias (sometimes `@/` in models), without the `.vue` extension.
- Comments and commit messages in French.

### API calls

A migration is **in progress**: prefer the generic `OblykApi` service for all new code.

```js
import OblykApi from '~/services/oblyk-api/OblykApi'

new OblykApi(this.$axios, this.$auth)
  .post('/public/areas', { area: this.data })
  .then((resp) => { /* resp.data */ })
  .catch((err) => { this.$root.$emit('alertFromApiError', err, 'area') })
  .then(() => { this.submitOverlay = false })
```

- `get / post / put / delete (url, data, options)`; the URL is relative to `/api/v1` and automatically suffixed with `.json` (use `options.format` to change it).
- Options: `multipart: true` (converts the object to `FormData` using Rails `a[b][c]` notation), `onUploadProgress`, `responseType`, `cancelable: true` (then `cancelApiRequest()`).
- The `Authorization` and `HttpApiAccessToken` headers are added automatically.
- If the response is JSON:API (`json_type === 'jsonapi.org'`), it is deserialized: `{ data, meta }`.
- The legacy `XxxApi extends BaseApi` classes (`CragApi`, `GymApi`…) are still widely used: do not extend them, and migrate to `OblykApi` when touching the related code. Do not call `this.$axios` directly from a component.

#### Migrating a legacy `XxxApi` call

Replace the call in place (no intermediate wrapper); delete the legacy class once it has no consumer left.

| Legacy `axios.request({...})` | `OblykApi` |
|---|---|
| `url: \`${this.baseUrl}/public/crags/${id}.json\`` | first argument: `` `/public/crags/${id}` `` (no `.json`) |
| `method: 'GET', params: {...}` | `.get(url, params)` |
| query string inlined in the URL (`.json?query=${q}`) | move it to `params` (`.get(url, { query: q })`), it is then properly encoded |
| `method: 'POST' / 'PUT' / 'DELETE', data: {...}` | `.post / .put / .delete(url, data)` (keep the same envelope, e.g. `{ crag: data }`) |
| URL ending in `.csv` (or any non-JSON format) | `options.format: '.csv'` |
| `responseType: 'blob'` | `options.responseType: 'blob'` |
| `CancelToken` + `cancelSearch()` | `options.cancelable: true` + `cancelApiRequest()` on the same instance |
| `onUploadProgress` / `FormData` | `options.onUploadProgress` / `options.multipart: true` |

⚠️ Response shape: `OblykApi` deserializes JSON:API responses (`{ data, meta }`) whereas legacy classes returned the raw payload. Check the endpoint's format and adapt the caller if it read `resp.data.data`.

### Models

A migration is in progress; models are meant to be phased out.

```js
const crag = await new Crag({ axios: this.$axios, auth: this.$auth })._find(id)
const gymRoute = new GymRoute({ attributes: resp.data })
```

API attributes are copied onto the instance; getters (`path`, `className`, etc.) hold the presentation logic. A model must implement `toJSON () { return this._buildJsonObject(Model) }`.

### Pages

- A resource page uses a **concern** (`mixins: [CragConcern]`) that performs the `fetch()` and provides `head()` (title, description, Open Graph).
- Use `$fetchState.pending` to display a skeleton (`components/layouts/SkeletonLoader*`).
- Nested pages: `<nuxt-child>`; for a sub-page that must not render inside its parent (e.g. `edit.vue`), add `meta: { orphanRoute: true }`.
- Always define `head()` (at least the title) on a new page.

### Forms

- `FormHelpers` mixin: `submitMethode` prop (`'post'` / `'put'`), `isEditingForm()`, `submitText()`, `submitOverlay` state.
- `<submit-form :overlay="submitOverlay" :submit-local-key="submitText()">` and `<close-form>` components in `components/forms/`.
- API errors: `this.$root.$emit('alertFromApiError', err, '<object>')`; simple success/error messages: `alertSimpleSuccess` / `alertSimpleError` (handled by `components/layouts/AppAlert.vue`).

### i18n

- `no_prefix` strategy, default locale `fr`.
- **Every new key must be added to both `lang/fr-FR.js` AND `lang/en-US.js`** (both files share the same structure and line count).
- Texts specific to a concern can be declared locally via `i18n: { messages: { fr: {...}, en: {...} } }`.
- Use inclusive writing with the middle dot in French (`Ajouté·e`).

### SSR

- The app is server-side rendered: guard any access to `window`, `document`, `localStorage`, Leaflet, Three.js, etc. (`process.client`, `mounted` hook, or an `isMounted` flag in the template as in `components/maps/`). Leaflet maps rendered server-side have already caused memory leaks.
- `localforage` (`this.$localforage.gymRoutes`) is used as a client-side cache for gym routes: invalidate the entry after a change.

### Component communication

Many events go through the `this.$root.$emit / $on` bus (remember the `$off` in `beforeDestroy`). Shared persistent state goes through Vuex (`this.$store.dispatch('module/action')`).

## Things to watch out for

- `dist/`, `.nuxt/`, `node_modules/`, `log/` are generated: do not modify them.
- Do not edit `package-lock.json` by hand.
