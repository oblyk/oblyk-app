<template>
  <div>
    <page-header
      :title="$t('components.cragRoute.new')"
      :back-to="cragSector?.app_path"
    />
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="crag-route-form">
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
import PageHeader from '~/components/layouts/PageHeader'
import CragRouteForm from '~/components/cragRoutes/forms/CragRouteForm'
import { CragSectorConcern, useCragSectorConcern } from '~/concerns/CragSectorConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CragRouteForm },
  mixins: [CragSectorConcern],

  setup () {
    return useCragSectorConcern()
  },

  data () {
    return {
      crag: null
    }
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.sectors.cragSector.routes.new.title')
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
