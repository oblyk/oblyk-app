// Moves pages marked `orphanRoute: true` (e.g. pages/crags/[cragId]/[cragName]/edit.vue) out of their parent route:
// they become root routes and are not rendered in their parent's <NuxtPage>.
// The key is declared in definePageMeta({ orphanRoute: true }) and extracted at build time through
// experimental.extraPageMetaExtractionKeys.
import { defineNuxtModule } from '@nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'oblyk-router-orphan' },

  setup (_options, nuxt) {
    const keys = nuxt.options.experimental.extraPageMetaExtractionKeys || []
    nuxt.options.experimental.extraPageMetaExtractionKeys = [...keys, 'orphanRoute']

    nuxt.hook('pages:resolved', (pages) => {
      const orphans = []
      for (const page of pages) {
        if (!page.children?.length) { continue }
        for (const child of page.children) {
          if (child.meta?.orphanRoute) {
            orphans.push({ ...child, path: `${page.path}/${child.path}` })
          }
        }
        page.children = page.children.filter(child => !child.meta?.orphanRoute)
      }
      pages.push(...orphans)
    })
  }
})
