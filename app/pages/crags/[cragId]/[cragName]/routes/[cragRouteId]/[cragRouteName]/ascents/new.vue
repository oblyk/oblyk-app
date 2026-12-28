<template>
  <div>
    <page-header
      :title="$t('components.ascentCragRoute.new', { name: cragRoute?.name || '…' })"
      :back-to="cragRoute?.app_path"
    />
    <v-container v-if="cragRoute">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <ascent-crag-route-form
            :crag-route="cragRoute"
            submit-methode="post"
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

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AscentCragRouteForm },
  mixins: [CragRouteConcern],

  setup () {
    return useCragRouteConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.routes.cragRoute.ascents.new.title')
    }
  }
}
</script>
