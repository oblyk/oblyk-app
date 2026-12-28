<template>
  <div>
    <page-header :title="$t('actions.editName', { name: gymSector?.name || '…' })" />
    <spinner v-if="loadingGymSector" />

    <v-container v-if="gymSpace && !loadingGymSector">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <p class="text-title-small mb-4" v-html="$t('components.gymSector.addNewExplain')" />
          <gym-sector-form
            :gym-space="gymSpace"
            :gym-sector="gymSector"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymSpaceConcern, useGymSpaceConcern } from '@/concerns/GymSpaceConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '@/components/layouts/Spiner'
import GymSectorForm from '@/components/gymSectors/forms/GymSectorForm'
import { GymSectorConcern } from '@/concerns/GymSectorConcern'

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, GymSectorForm, Spinner },
  mixins: [GymSpaceConcern, GymSectorConcern],

  setup () {
    return useGymSpaceConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.gymSector?.name })
    }
  }
}
</script>
