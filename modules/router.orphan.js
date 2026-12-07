// Sort de leur route parente les pages marquées `orphanRoute: true` (ex. pages/crags/[cragId]/[cragName]/edit.vue) :
// elles deviennent des routes de premier niveau et ne s'affichent pas dans le <NuxtPage> de leur parent.
// Port Nuxt 4 du module Nuxt 2 (this.extendRoutes) : la clé est déclarée dans definePageMeta({ orphanRoute: true }),
// extraite au build grâce à experimental.extraPageMetaExtractionKeys (remplace nuxt-route-meta).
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
