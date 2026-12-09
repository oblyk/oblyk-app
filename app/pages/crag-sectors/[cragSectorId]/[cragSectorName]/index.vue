<template>
  <div>
    <crag-sector-head :crag-sector="cragSector" />
    <crag-sector-description :crag-sector="cragSector" />
    <client-only>
      <crag-routes
        class="mt-4 mb-10"
        :crag-sector="cragSector"
        :card-elevation="0"
      />
      <crag-route-drawer />
    </client-only>
  </div>
</template>

<script>
import CragSectorDescription from '~/components/cragSectors/CragSectorDescription'
import CragSectorHead from '~/components/cragSectors/layout/CragSectorHead'
const CragRoutes = defineAsyncComponent(() => import('~/components/cragRoutes/CragRoutes'))
const CragRouteDrawer = defineAsyncComponent(() => import('@/components/cragRoutes/CragRouteDrawer'))

definePageMeta({ scrollToTop: true })

export default {
  components: {
    CragSectorHead,
    CragRouteDrawer,
    CragRoutes,
    CragSectorDescription
  },
  props: {
    cragSector: {
      type: Object,
      required: true
    }
  }
}
</script>
