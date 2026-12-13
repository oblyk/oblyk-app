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
import { useCragRouteConcern } from '~/concerns/CragRouteConcern'
import { useCragConcern } from '~/concerns/CragConcern'
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragRouteForm },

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
