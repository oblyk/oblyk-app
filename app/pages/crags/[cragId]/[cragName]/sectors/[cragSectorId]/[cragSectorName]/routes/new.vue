<template>
  <v-container v-if="crag">
    <v-row class="justify-center">
      <v-col class="crag-route-form">
        <h2 class="mb-4">
          {{ $t('components.cragRoute.new') }}
        </h2>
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
import { CragSectorConcern, useCragSectorConcern } from '~/concerns/CragSectorConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragRouteForm },
  mixins: [CragSectorConcern],

  setup () {
    return useCragSectorConcern()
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

  data () {
    return {
      crag: null
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  mounted () {
    this.getCrag()
  },

  methods: {
    getCrag () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.$route.params.cragId}`)
        .then((resp) => {
          this.crag = resp.data
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.crag-route-form {
  max-width: 750px;
}
</style>
