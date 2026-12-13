<template>
  <v-container>
    <v-row v-if="crag" class="justify-center">
      <v-col class="crag-route-form">
        <h2 class="mb-4">
          {{ $t('components.cragRoute.new') }}
        </h2>
        <v-alert color="blue" variant="tonal">
          {{ $t('components.cragRoute.newRouteWarning') }}
        </v-alert>
        <crag-route-form
          :crag="crag"
          :crag-sector="cragSector"
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { useCragConcern } from '~/concerns/CragConcern'
import { useCragSectorConcern } from '~/concerns/CragSectorConcern'
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragRouteForm },

  setup () {
    return {
      ...useCragConcern(),
      ...useCragSectorConcern()
    }
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.routes.new.title')
    }
  }
}
</script>

<style lang="scss" scoped>
.crag-route-form {
  max-width: 750px;
}
</style>
