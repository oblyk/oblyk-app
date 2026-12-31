// Texts and addresses written by the users, before they are inserted in HTML or in a link

// Web pages, e-mails, phones and addresses without protocol. A character reference (`&#58;`) before the first slash
// could hide another protocol: such an address is refused.
const SAFE_URL = /^\s*(https?:|mailto:|tel:|[^:&]*([/?#]|$))/i

export const isSafeUrl = url => SAFE_URL.test(url || '')

// For `:href`: without value, the text of the link stays displayed but does not lead anywhere
export const safeUrl = url => isSafeUrl(url) ? url : undefined

export const escapeHtml = html => html
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

// Copy of an API response whose texts can all be inserted in HTML
export function escapeHtmlValues (value) {
  if (typeof value === 'string') { return escapeHtml(value) }
  if (Array.isArray(value)) { return value.map(escapeHtmlValues) }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, escapeHtmlValues(item)]))
  }
  return value
}
