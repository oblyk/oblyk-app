// True when the API refuses the session (wrong or expired token), the only reason to delete it. Any other failure
// (network, 429, 5xx) is temporary: the session must be kept.
export function isSessionRefused (error) {
  const { status, data } = error?.response || {}
  return status === 401 || (status === 403 && data?.error === 'broken_refresh_token')
}

// Path of the site read from a `redirect_to` parameter, or null: an address of another site is ignored
// ("//example.org" and "/\example.org" also lead to another site)
export function internalPath (path) {
  return /^\/(?![/\\])/.test(path || '') ? path : null
}

// Sign-in or sign-up page, coming back to `redirectTo` afterwards
export function sessionPageRoute (path, redirectTo) {
  return { path, query: redirectTo ? { redirect_to: redirectTo } : {} }
}

// Pages without interest once signed in: the presentation of Oblyk, then the pages about the session and the errors
const PRESENTATION_PAGES = ['/', '/oblyk']
const SESSION_PAGES = /^\/(sign-in|sign-up|reset-password|new-password|errors)(\/|$)/

// Sign-in page opened by a button of the page `route`: comes back to this page afterwards, or goes to the dashboard
// from a page without interest once signed in. `back_to` is the target of the arrow of the sign-in page.
export function signInRouteFrom (route) {
  if (SESSION_PAGES.test(route.path)) {
    return sessionPageRoute('/sign-in', internalPath(route.query.redirect_to))
  }
  const { path, query } = sessionPageRoute('/sign-in', PRESENTATION_PAGES.includes(route.path) ? null : route.fullPath)
  // `alert`: no "you must be signed in" message, the button was clicked on purpose
  return { path, query: { ...query, alert: 'false', back_to: route.fullPath } }
}
