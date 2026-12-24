// Refusal of the audience measurement, kept in a cookie. Browser only.
const COOKIE = 'matomo_ignore'
const VALUE = 'ignore'

// Longest lifetime accepted by Chrome
const MAX_AGE = 400 * 24 * 60 * 60

export const isMatomoRefused = () => document.cookie.split('; ').includes(`${COOKIE}=${VALUE}`)

export function saveMatomoRefusal (refused) {
  document.cookie = `${COOKIE}=${VALUE}; path=/; SameSite=Lax; max-age=${refused ? MAX_AGE : 0}`
}
