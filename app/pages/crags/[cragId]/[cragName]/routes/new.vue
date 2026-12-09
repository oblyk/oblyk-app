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
import { useApiResource } from '~/composables/useApiResource'
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragRouteForm },

  setup () {
    return {
      ...useApiResource('crag', params => `/public/crags/${params.cragId}`),
      ...useApiResource('cragSector', params => params.cragSectorId ? `/public/crag_sectors/${params.cragSectorId}` : null)
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter une ligne'
      },
      en: {
        metaTitle: 'Add crag route'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>

<style lang="scss" scoped>
.crag-route-form {
  max-width: 750px;
}
</style>
