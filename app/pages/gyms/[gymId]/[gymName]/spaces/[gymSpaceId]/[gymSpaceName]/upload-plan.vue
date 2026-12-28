<template>
  <div>
    <page-header :title="$t('components.gymSpace.uploadPlanFor', { name: gymSpace?.name || '…' })" />
    <v-container v-if="gymSpace">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <client-only>
            <gym-space-plan-form
              :gym-space="gymSpace"
            />
          </client-only>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import GymSpacePlanForm from '@/components/gymSpaces/forms/GymSpacePlanForm'
import { GymSpaceConcern, useGymSpaceConcern } from '@/concerns/GymSpaceConcern'

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, GymSpacePlanForm },
  mixins: [GymSpaceConcern],

  setup () {
    return useGymSpaceConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.gymSpace.uploadPlan.title')
    }
  }
}
</script>
