<!-- Port de pages/crags/_cragId/_cragName.vue. Pied de page (AppFooter) non porté (PoC) -->
<template>
  <div>
    <skeleton-loader-page-head v-if="cragPending || !crag" />
    <div v-else>
      <crag-page-header :crag="crag" />
      <v-container class="crag-container">
        <!-- <nuxt-child> → <NuxtPage> : les attributs (ici :crag) sont transmis à la page enfant -->
        <NuxtPage
          :key="$route.params.cragId"
          :crag="crag"
        />
      </v-container>
    </div>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'
import SkeletonLoaderPageHead from '~/components/layouts/SkeletonLoaderPageHead'
import CragPageHeader from '~/components/crags/layouts/CragPageHeader'

export default {
  components: {
    CragPageHeader,
    SkeletonLoaderPageHead
  },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  }
}
</script>

<style scoped lang="scss">
.crag-container {
  max-width: 1100px;
  min-height: calc(100vh - 420px);
}
</style>
