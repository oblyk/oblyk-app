<template>
  <v-container v-if="cragRoute && crag">
    <v-row class="justify-center">
      <v-col class="crag-route-form">
        <h2 class="mb-4">
          {{ $t('actions.edit') }}
          {{ cragRoute.name }}
        </h2>
        <crag-route-form
          :crag-route="cragRoute"
          :crag="crag"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { useApiResource } from '~/composables/useApiResource'
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragRouteForm },

  setup () {
    return {
      ...useApiResource('cragRoute', params => `/public/crags/${params.cragId}/crag_routes/${params.cragRouteId}`),
      ...useApiResource('crag', params => `/public/crags/${params.cragId}`)
    }
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.cragRoute?.name })
    }
  }
}
</script>

<style lang="scss" scoped>
.crag-route-form {
  max-width: 750px;
}
</style>
