<template>
  <div>
    <page-header
      :title="$t('components.ascentCragRoute.edit', { name: cragRoute?.name || '…' })"
      :back-to="cragRoute?.app_path"
    />
    <v-container v-if="cragRoute && ascentCragRoute">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <ascent-crag-route-form
            :ascent-crag-route="ascentCragRoute"
            :crag-route="cragRoute"
            submit-methode="put"
            :back-btn="false"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragRouteConcern, useCragRouteConcern } from '~/concerns/CragRouteConcern'
import PageHeader from '~/components/layouts/PageHeader'
import AscentCragRouteForm from '~/components/ascentCragRoutes/forms/AscentCragRouteForm'
import { AscentCragRouteConcern, useAscentCragRouteConcern } from '~/concerns/AscentCragRouteConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AscentCragRouteForm },
  mixins: [CragRouteConcern, AscentCragRouteConcern],

  setup () {
    return {
      ...useCragRouteConcern(),
      ...useAscentCragRouteConcern()
    }
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.routes.cragRoute.ascents.ascentCragRoute.edit.title')
    }
  }
}
</script>
