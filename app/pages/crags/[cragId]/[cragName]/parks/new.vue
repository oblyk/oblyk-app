<template>
  <div>
    <page-header :title="$t('actions.addPark')" />
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <park-form
            :crag="crag"
            submit-methode="post"
            :back-btn="false"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '@/concerns/CragConcern'
import PageHeader from '~/components/layouts/PageHeader'
import ParkForm from '@/components/parks/forms/ParkForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, ParkForm },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.parks.new.title')
    }
  }
}
</script>
