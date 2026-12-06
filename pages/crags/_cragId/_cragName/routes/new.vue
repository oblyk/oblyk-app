<template>
  <v-container>
    <v-row v-if="crag" justify="center">
      <v-col class="crag-route-form">
        <h2 class="mb-4">
          {{ $t('components.cragRoute.new') }}
        </h2>
        <v-alert color="blue" text>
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
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  meta: { orphanRoute: true },
  components: { CragRouteForm },
  middleware: ['auth'],

  data () {
    return {
      cragSector: null,
      crag: null
    }
  },

  async fetch () {
    this.crag = await new OblykApi(this.$axios, this.$auth)
      .get(`/public/crags/${this.$route.params.cragId}`)
      .then((resp) => { return resp.data })

    if (this.$route.params.cragSectorId) {
      this.cragSector = await new OblykApi(this.$axios, this.$auth)
        .get(`/public/crag_sectors/${this.$route.params.cragSectorId}`)
        .then((resp) => { return resp.data })
    } else {
      this.cragSector = null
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
