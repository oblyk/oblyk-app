<template>
  <div>
    <page-header :title="$t('components.gymSpace.uploadThreeDFor', { name: gymSpace?.name || '…' })" />
    <v-container v-if="gymSpace">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <client-only>
            <gym-space-three-d-plan-form
              :gym-space="gymSpace"
            />
          </client-only>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymSpaceConcern, useGymSpaceConcern } from '@/concerns/GymSpaceConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymSpaceThreeDPlanForm from '~/components/gymSpaces/forms/GymSpaceThreeDPlanForm'

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, GymSpaceThreeDPlanForm },
  mixins: [GymSpaceConcern],

  setup () {
    return useGymSpaceConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.gymSpace.upload3d.title')
    }
  }
}
</script>
