<template>
  <div>
    <page-header :title="$t('meta.crags.crag.parks.park.edit.title')" />
    <v-container v-if="park">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <park-form
            :crag="park.crag"
            :park="park"
            submit-methode="put"
            :back-btn="false"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { ParkConcern, useParkConcern } from '~/concerns/ParkConcern'
import PageHeader from '~/components/layouts/PageHeader'
import ParkForm from '~/components/parks/forms/ParkForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, ParkForm },
  mixins: [ParkConcern],

  setup () {
    return useParkConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.parks.park.edit.title')
    }
  }
}
</script>
