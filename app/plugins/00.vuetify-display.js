// Screen width assumed during server-side rendering, guessed from the user-agent.
// Vuetify renders the server page with this width, so desktop visitors get the app bar and the open
// navigation drawer in the initial HTML instead of the mobile layout (width 0, `display.mobile` true).
//
// The guessed width is passed to the browser (useState) so hydration uses the same value; Vuetify then measures
// the real width (display.update() on `app:suspense:resolve`). A wrong guess (iPad reporting itself as a Mac,
// narrow desktop window) is corrected at that point, with a layout shift.
//
// The HTML depends on the user-agent: responses carry `Vary: User-Agent` for HTTP caches.
const MOBILE_WIDTH = 400 // xs: phone
const TABLET_WIDTH = 800 // sm, below the mobile threshold (840 px): drawer closed
const DESKTOP_WIDTH = 1280 // lg

function widthFromUserAgent (userAgent) {
  // No user-agent: width 0, mobile rendering
  if (!userAgent) { return 0 }
  if (/Mobi|iPhone|iPod|Opera Mini/i.test(userAgent)) { return MOBILE_WIDTH }
  if (/iPad|Android|Tablet|Silk|Kindle/i.test(userAgent)) { return TABLET_WIDTH }
  return DESKTOP_WIDTH
}

export default defineNuxtPlugin({
  name: 'oblyk:vuetify-display',
  // Must run before the vuetify-nuxt-module plugin (order: 25), which calls the hooks
  order: 20,
  setup (nuxtApp) {
    const clientWidth = useState('oblyk-ssr-client-width', () => 0)
    if (import.meta.server) {
      clientWidth.value = widthFromUserAgent(useRequestHeader('user-agent'))
      useResponseHeader('Vary').value = 'User-Agent'
    }
    // Read here, where the Nuxt context is available, not inside the hook called later
    const width = clientWidth.value

    nuxtApp.hook('vuetify:before-create', ({ vuetifyOptions }) => {
      if (width > 0) {
        vuetifyOptions.ssr = { clientWidth: width, clientHeight: 0 }
      }
    })
  }
})
