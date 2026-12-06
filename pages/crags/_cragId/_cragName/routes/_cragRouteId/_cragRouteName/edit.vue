<template>
  <v-container v-if="cragRoute && crag">
    <v-row justify="center">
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
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  meta: { orphanRoute: true },
  components: { CragRouteForm },
  middleware: ['auth'],

  data () {
    return {
      crag: null,
      cragRoute: null
    }
  },

  async fetch () {
    this.cragRoute = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/crags/${this.$route.params.cragId}/crag_routes/${this.$route.params.cragRouteId}`)
      .then((resp) => { return resp.data })

    this.crag = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/crags/${this.$route.params.cragId}`)
      .then((resp) => { return resp.data })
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
