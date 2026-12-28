<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: cragRoute?.name || '…' })"
      :back-to="cragRoute?.app_path"
    />
    <v-container v-if="cragRoute && crag">
      <v-row class="justify-center">
        <v-col class="crag-route-form">
          <crag-route-form
            :crag-route="cragRoute"
            :crag="crag"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { useCragRouteConcern } from '~/concerns/CragRouteConcern'
import { useCragConcern } from '~/concerns/CragConcern'
import PageHeader from '~/components/layouts/PageHeader'
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CragRouteForm },

  setup () {
    return {
      ...useCragRouteConcern(),
      ...useCragConcern()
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
