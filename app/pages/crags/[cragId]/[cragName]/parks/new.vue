<template>
  <v-container v-if="crag">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.addPark') }}
        </h2>
        <park-form
          :crag="crag"
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { CragConcern, useCragConcern } from '@/concerns/CragConcern'
import ParkForm from '@/components/parks/forms/ParkForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { ParkForm },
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
