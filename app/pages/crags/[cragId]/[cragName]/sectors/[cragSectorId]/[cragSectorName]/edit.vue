<template>
  <v-container v-if="!cragSectorPending">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.edit') }}
          {{ cragSector.name }}
        </h2>
        <crag-sector-form
          :crag="cragSector.crag"
          :crag-sector="cragSector"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import CragSectorForm from '~/components/cragSectors/forms/CragSectorForm'
import { CragSectorConcern, useCragSectorConcern } from '~/concerns/CragSectorConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragSectorForm },
  mixins: [CragSectorConcern],

  setup () {
    return useCragSectorConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.cragSector?.name })
    }
  }
}
</script>
