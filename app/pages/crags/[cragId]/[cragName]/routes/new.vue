<template>
  <div>
    <page-header :title="$t('components.cragRoute.new')" />
    <v-container>
      <v-row v-if="crag" class="justify-center">
        <v-col class="crag-route-form">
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
  </div>
</template>

<script>
import { useCragConcern } from '~/concerns/CragConcern'
import { useCragSectorConcern } from '~/concerns/CragSectorConcern'
import PageHeader from '~/components/layouts/PageHeader'
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CragRouteForm },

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
