<template>
  <div>
    <page-header :title="$t('actions.editName', { name: gymSpace?.name || '…' })" />
    <v-container v-if="gymSpace">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-space-form
            :gym-space="gymSpace"
            :gym-id="$route.params.gymId"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import GymSpaceForm from '@/components/gymSpaces/forms/GymSpaceForm'
import { GymSpaceConcern, useGymSpaceConcern } from '@/concerns/GymSpaceConcern'

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, GymSpaceForm },
  mixins: [GymSpaceConcern],

  setup () {
    return useGymSpaceConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.gymSpace?.name })
    }
  }
}
</script>
