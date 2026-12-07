<!-- Port de pages/crags/_cragId/_cragName/index.vue, limité à l'en-tête et aux informations (PoC).
     Non portés : ascensions, topos, grimpeur·euses autour, articles, chiffres, commentaires, versions -->
<template>
  <div v-if="crag">
    <crag-head :crag="crag" />

    <!-- Crag information, map, etc. -->
    <v-row class="mt-1">
      <v-col cols="12">
        <crag-info :crag="crag" />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapStores } from 'pinia'
import CragInfo from '~/components/crags/CragDescription'
import CragHead from '~/components/crags/layouts/CragHead.vue'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

// Remplace l'option de page `scrollToTop: true` de Nuxt 2
definePageMeta({ scrollToTop: true })

export default {
  components: {
    CragHead,
    CragInfo
  },
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.crag.app_path, page: this.$route.path })
  }
}
</script>
