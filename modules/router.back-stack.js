// Pages the back arrow never returns to: forms named `new` or `edit` (and their variants), then the pages about the
// session, the errors and the maintenance. Other pages use definePageMeta({ inBackStack: false }).
import { basename } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'

// `new-versions` is a list, not a form
const FORM_FILES = /^(new|edit|edit-.+|new-(pdf|web)-guide-book)\.vue$/
const EXCLUDED_PATHS = /^\/(sign-in|sign-up|reset-password|new-password|maintenance|errors\/.+)$/

export default defineNuxtModule({
  meta: { name: 'oblyk-router-back-stack' },

  setup (_options, nuxt) {
    const exclude = (pages) => {
      for (const page of pages) {
        if (FORM_FILES.test(basename(page.file || '')) || EXCLUDED_PATHS.test(page.path)) {
          page.meta = { ...page.meta, inBackStack: false }
        }
        if (page.children) { exclude(page.children) }
      }
    }
    nuxt.hook('pages:resolved', exclude)
  }
})
