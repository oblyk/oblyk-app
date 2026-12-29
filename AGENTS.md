# AGENTS.md — Oblyk App

Front-end of [Oblyk](https://oblyk.org), a community-driven, open-data website dedicated to climbing (crags, routes, gyms, logbook, partner search, contests, spray walls…).
This repository contains **only the web application**; the Rails API lives in [oblyk-api](https://github.com/oblyk/oblyk-api).

## Stack

- **Nuxt 4** (`nuxt ^4.7`, SSR, Vite) + **Vue 3** (Options API kept) + **Pinia**
- **Vuetify 4** via `vuetify-nuxt-module` (variables in `app/assets/variables.scss`, themes and options in `nuxt.config.ts`)
- Icons: `@mdi/js` (SVG path imports, no webfont)
- `$auth` and `$axios` are home-made plugins (`app/plugins/02.axios.js`, `03.auth.js`) that keep the `@nuxtjs/auth-next` / `@nuxtjs/axios` interface; `@nuxtjs/i18n` (vue-i18n in composition mode; `$t`, `this.$i18n` stay available in Options API through `globalInjection`), `@vite-pwa/nuxt`, `localforage` (plugin `07.localforage.client.js`), Matomo (plugin `08.matomo.client.js`)
- Error tracking: `@sentry/nuxt`, only when `VUE_APP_SENTRY_DSN` is set (`sentry.client.config.js`, `sentry.server.config.js`, shared options in `app/services/sentry/sentryOptions.js`). Errors only; never send personal data
- Maps: Leaflet used directly (+ markercluster, editable); 3D: `three`; charts: `chart.js` 4 / `vue-chartjs` 5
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
npm run test:e2e   # browser tests, app and API running (see e2e/README.md)
```

With Docker: `make install`, `make dev`, `make lint` (see `Makefile`).

CI (`.github/workflows/PR.yml`, on pull requests and on pushes to `master`) only runs `npm ci`, `npm run lint` and `npm run build`. After a change, run at least `npm run lint` (or `npx eslint <files>`).

There are no unit tests. Browser tests of the main user journeys live in `e2e/` (Playwright) and run locally, not in CI: they need the API and the dev server. Read `e2e/README.md` first. After a change to navigation, sessions, search, maps, crag pages or gym spaces, run the matching file (`npm run test:e2e -- <file>`).

Configuration: copy `.env.example` to `.env`. All variables are prefixed with `VUE_APP_` (API, cable, Matomo, Mapbox, maintenance, staging…). Application code reads them only through `AppEnv` (`import { AppEnv } from '~/services/app-env/AppEnv'`, e.g. `AppEnv.appUrl`); never read `process.env.VUE_APP_*` elsewhere (only `nuxt.config.ts` and `server/` do, as they run in Node). A variable read through `AppEnv` must also be listed in `APP_ENV_KEYS` in `nuxt.config.ts` (values are fixed at build time). A new variable used by the app must be added to `AppEnv` and `.env.example`. Never commit `.env`.

## Project structure

Nuxt 4 layout: application sources in `app/` (the `~/` and `@/` aliases point to `app/`), static files in `public/`, translations in `i18n/locales/`; `server/`, `modules/` and `nuxt.config.ts` stay at the root.

| Directory | Role |
|---|---|
| `app/pages/` | Nuxt routes (file-based routing, `[id]`, `[slug]` params) |
| `app/components/` | Components, organized by domain (`crags/`, `gymRoutes/`, `sprayWalls/`, `contests/`…). `forms/` = reusable inputs, `ui/` = small generic components, `layouts/` = header, footer, alerts, skeletons |
| `app/concerns/` | **Page** mixins: resource loading (`fetch`), `head()`/SEO tags (e.g. `CragConcern`, `GymConcern`) |
| `app/mixins/` | Utility mixins (`FormHelpers`, `DateHelpers`, `GradeMixin`, `ImageVariantHelpers`, `LoadingMoreHelpers`…) as named exports |
| `app/services/oblyk-api/` | Oblyk API access (see below) |
| `app/services/osm-nominatim/` | OpenStreetMap geocoding |
| `app/stores/` | Pinia stores (`oblykEnvironment`, `notification`, `appSnackbarPusher`, `likes`, `theme`…); `plugins/05.persisted-state.client.js` persists part of it |
| `app/channels/` | ActionCable channel definitions |
| `app/plugins/` | Numbered to fix the order: `$bus`, `$axios` (token refresh on 401, redirects on 403), `$auth`, `head()` option, persisted state, ActionCable, localforage, Matomo |
| `app/middleware/` | `maintenance` (global), `admin`, `gymAdmin` |
| `modules/router.orphan.js` | Moves child pages marked `meta: { orphanRoute: true }` up to root routes |
| `i18n/locales/` | `fr-FR.js` and `en-US.js` translations; `meta/fr-FR.js` and `meta/en-US.js` for page titles and descriptions (`meta.*` keys) |
| `app/layouts/` | `default`, `blank`, `contest`, `print`, `error` |
| `config/`, `Capfile`, `Gemfile` | Capistrano deployment (build on server, rolling restart of systemd `oblyk-app@<port>` units) |

## Conventions

### Code style

- ESLint `@nuxtjs` + `plugin:nuxt/recommended`: 2 spaces, no semicolons, single quotes, space before function parentheses (`data () {`), LF, final newline.
- `vue/no-v-html` is disabled (used for rendered Markdown).
- Components in PascalCase in file names, kebab-case in templates (`<crag-page-header>`).
- **No component auto-import** (`components: false`): every component must be explicitly imported and declared in `components: {}`.
- Imports use the `~/` alias (some older files use `@/`), without the `.vue` extension.
- Code comments in English; commit messages in French.
- A comment explains what the code does when it is not obvious (a constraint, a trap, a non-standard behavior); no comment that paraphrases the code. It must stay true over time: no reference to past versions (Nuxt 2, Vuetify 2), to an ongoing migration or to one-off measurements. History and measurements belong in tracking documents, not in the code.
- Exception: short section labels in templates (`<!-- CRAG MAP FILTER -->`, `<!-- Comments -->`…) are kept, they help find one's way in long templates. Do not remove them when cleaning up comments.
- In CSS/SCSS (`<style>` blocks and `.scss` files), write comments as `/* … */`, never `// …`: an apostrophe in a `//` comment (`l'en-tête`) can break compilation (`CssSyntaxError: Unclosed string`).

### Icons and static values

- Icons (`@mdi/js`, `~/assets/oblyk-icons`) are SVG path strings. In Options API, a module import is not visible in the template: expose it through `setup ()`, **not `data ()`**, so it is not made reactive. `data ()` is only for reactive state.
  ```js
  setup () {
    return { mdiPencil, oblykClimbBoulder }
  },
  ```
- If the page already has a concern `setup ()`, spread it: `return { ...useCragConcern(), mdiPencil }` (the composables return refs, so spreading keeps reactivity).
- Mixins cannot declare `setup ()` (Vue 3): their icons stay in `data ()` (e.g. `MyAscentStatusMixin`).
- An icon used only in the script (computed, methods) needs no declaration: use the import directly.
- Icon imports from `@mdi/js` and `~/assets/oblyk-icons` are inlined at build time by the `oblyk:inline-icons` Vite plugin (`modules/inline-icons.js`), so each chunk only carries its own icons. Keep the named-import form `import { mdiX } from '@mdi/js'` (no `import *`, no re-export); an unknown icon name fails the build. After editing `oblyk-icons/index.js`, restart `nuxt dev`.

### Spacing and CSS layers

- Vuetify 4 puts its styles in CSS layers (`vuetify-core` < `vuetify-components` < `vuetify-utilities`…). Unlayered CSS always wins over layered CSS, whatever the specificity: a global `p { … }` outside a layer silently overrides `mb-0`, `pl-7`, etc.
- The reset in `app/assets/main.scss` (`margin: 0; padding: 0` on `p`, `h1`–`h6`, `ul`, `ol`…) lives in `@layer vuetify-core`. Keep any new global base style in that layer; never add a global element rule outside a layer.
- Text blocks have **no default margin**: set the spacing explicitly with utility classes (`<p class="mb-4">`, `<ul class="pl-6">`). Do not add `mb-0` (useless).
- Injected HTML (`v-html` of Markdown rendered by the API, article body…) cannot carry classes: put the `html-content` class on its container (restores `p` margins and list indentation). `MarkdownText` has its own styles.

### API calls

All API calls go through the generic `OblykApi` service.

```js
import OblykApi from '~/services/oblyk-api/OblykApi'

new OblykApi(this.$axios, this.$auth)
  .post('/public/areas', { area: this.data })
  .then((resp) => { /* resp.data */ })
  .catch((err) => { this.$bus.emit('alertFromApiError', err, 'area') })
  .then(() => { this.submitOverlay = false })
```

- `get / post / put / delete (url, data, options)`; the URL is relative to `/api/v1` and automatically suffixed with `.json` (use `options.format` to change it).
- Options: `multipart: true` (converts the object to `FormData` using Rails `a[b][c]` notation), `onUploadProgress`, `responseType`, `cancelable: true` (then `cancelApiRequest()`), `headers` (extra headers merged with the default ones).
- The `Authorization` and `HttpApiAccessToken` headers are added automatically.
- If the response is JSON:API (`json_type === 'jsonapi.org'`), it is deserialized: `{ data, meta }`; otherwise the raw axios response is returned (`resp.data`). Check the endpoint's format in oblyk-api (`serializer(` in the controller action) before reading the response.
- Query parameters go in the `data` argument of `.get` (never inline them in the URL: they would not be encoded).
- Call `OblykApi` in place: do not create per-resource API classes or wrappers, and do not call `this.$axios` directly from a component.

### API data

There are no front-end model classes: API responses are used as plain objects (`this.crag = resp.data`). Do not wrap them in classes or add getters.

- **Paths**: a resource's public page comes from the API (`app_path`, and `app_paths` for gyms: `base`, `admin`, `public_space`, `admin_space`; some resources also expose `app_admin_path`, `rankers_app_path`, `route_app_path`, `sector_app_path`, `gym_space_app_path`). Never rebuild a public path from `id`/`slug_name` in the front end.
- **Edit/admin sub-routes** (`/edit`, `/picture`, `/print`…) are built in the component from the parent's `app_path` or from `gym.app_paths.admin` (e.g. `` `${crag.app_path}/edit` ``, `` `${gym.app_paths.admin}/openers` ``).
- **Derived values** (`climbing_types`, `climbable_types`, `seasons`, `orientations`, `difficulty_appreciation_status`, `has_styles`, `attachments.picture`…) are computed by the API. If a field is missing, add it to the API JSON (`*_to_json` or serializer) rather than computing it in the front end.
- Before reading a field, check that the JSON of the endpoint actually exposes it (the `*_to_json` method or the serializer used by the controller action), not only that the Rails model defines it.
- When a component edits a list taken from a prop or `$auth.user`, copy it first (`[...this.crag.climbing_types]`).

### Pages

- A resource page uses a **concern** split in two: a composable that loads the resource (`setup () { return useCragConcern() }`, built on `useApiResource`, `useAsyncData` underneath) and a mixin (`mixins: [CragConcern]`) that provides `head()` (title, description, Open Graph), with its texts under `meta.concerns.<resource>` in `i18n/locales/meta/`. A mixin cannot carry `setup` in Vue 3, hence the split. `$fetchState` no longer exists: use `<resource>Pending` and `refresh<Resource>()`. Pass `notFoundError: true` to `useApiResource` when the page cannot be displayed without the resource: a failure shows the error page (404, or 503 with a retry button).
- Use the `<resource>Pending` value returned by the concern's composable to display a skeleton (`app/components/layouts/SkeletonLoader*`).
- Pages live in `app/pages/` with `[param]` file names. Page options go through `definePageMeta({ middleware, layout, scrollToTop, orphanRoute: true })` (also valid in a classic `<script>`). Nested pages: `<nuxt-page>`; for a sub-page that must not render inside its parent (e.g. `edit.vue`), add `orphanRoute: true` to `definePageMeta`.
- Always define `head()` (at least the title) on a new page.
- `/` displays the presentation of Oblyk to visitors and the dashboard to signed-in users, without redirect (`components/homes/Home.vue`, `Dashboard.vue`). `/home` redirects to it; `/home/…` are the pages of the account. HTML pages must never be cached by a server or a CDN.
- No `hid` / `vmid` in `head()` meta tags: unhead deduplicates `<meta>` by `name` / `property` (a page's `description` or `og:*` replaces the layout's); `hid` is a deprecated Nuxt 2 key.

### Going back

`$backStack` (`app/plugins/10.back-stack.js`) keeps the pages visited in the browser tab, in line with the browser history.

- Back or close button: `this.$backStack.goBack(parent)`, never `$router.go(-1)`. `PageHeader` already does it; its `back-to` prop is only the page opened when nothing was visited before (by default, the page of the `redirect_to` parameter, or else the page above in the site tree).
- After the validation of a form: `this.$backStack.leaveForm(path)` instead of `$router.push(path)`, so that going back does not reopen the form.
- After a deletion from the page of the deleted resource: `this.$backStack.leaveDeleted(path, 'contestId')`, the second argument being the route parameter of the resource: none of its pages stays reachable by the arrow.
- Panel opened by a URL parameter (`?route=`): open it with a push, close it with `this.$backStack.closeQuery('route')`.
- The arrow never returns to pages named `new` or `edit` (`modules/router.back-stack.js`). For another form or an intermediate step, add `inBackStack: false` to `definePageMeta`.
- Tabs with a link (`<v-tab :to>`) take `replace`: the tabs of a page count as a single step. Exception: the tabs of crags and crag sectors, each one is a step (`tabs-in-back-stack` prop of `PageHeader`).
- Never call `window.history.replaceState` without keeping `window.history.state`: vue-router stores the rank of the page in it.
- Vuetify cancels a back navigation while a dialog is open: close the dialog first.

### Forms

- `FormHelpers` mixin: `submitMethode` prop (`'post'` / `'put'`), `isEditingForm()`, `submitText()`, `submitOverlay` state.
- `<submit-form :overlay="submitOverlay" :submit-local-key="submitText()">` and `<close-form>` components in `components/forms/`.
- Form page: title and arrow in `<page-header>`, no title in the body, no `<close-form>`, and `:go-back-btn="false"` on `<submit-form>`.
- API errors: `this.$bus.emit('alertFromApiError', err, '<object>')`; simple success/error messages: `alertSimpleSuccess` / `alertSimpleError` (handled by `components/layouts/AppAlert.vue`).

### i18n

- `no_prefix` strategy, default locale `fr`.
- **Every new key must be added to both `i18n/locales/fr-FR.js` AND `i18n/locales/en-US.js`** (both files share the same structure and line count).
- **No local `i18n: { messages }` block** in components, pages or concerns: it is a legacy-API feature (the app runs vue-i18n in composition mode); all messages live in `i18n/locales/`.
- Page titles and descriptions (`head()`) go in `i18n/locales/meta/fr-FR.js` and `meta/en-US.js` (same structure and line count), under `meta.<path>.title` / `.description`, the path mirroring `app/pages/`: static segments in camelCase, final `index` dropped, a group of dynamic segments named after the resource (`crags/[cragId]/[cragName]/guide-books.vue` → `meta.crags.crag.guideBooks.title`), home page `meta.index`, concerns `meta.concerns.<resource>` (e.g. `meta.concerns.crag.title`).
- Use inclusive writing with the middle dot in French (`Ajouté·e`).

### SSR

- The app is server-side rendered: guard any access to `window`, `document`, `localStorage`, Leaflet, Three.js, etc. (`import.meta.client`, `mounted` hook, or an `isMounted` flag in the template as in `components/maps/`). Leaflet maps rendered server-side have already caused memory leaks.
- `localforage` (`this.$localforage.gymRoutes`) is used as a client-side cache for gym routes: invalidate the entry after a change.

### Component communication

Many events go through the global `this.$bus` event bus (`plugins/event-bus.js`: `emit / on / off`, remember the `off` in `beforeUnmount`; `$root.$emit / $on` must no longer be used, they do not exist in Vue 3). Shared persistent state goes through Pinia stores (`app/stores/`, used in Options API with `mapStores(useXxxStore)`; in `beforeCreate` / `data ()` call `useXxxStore()` directly, computed properties do not exist yet).

## Things to watch out for

- `dist/`, `.nuxt/`, `.output/`, `node_modules/`, `log/` are generated: do not modify them.
- Do not edit `package-lock.json` by hand.
