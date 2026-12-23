<template>
  <v-container v-if="gymSpace">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.edit') }}
          "{{ gymSpace.name }}"
        </h2>
        <gym-space-form
          :gym-space="gymSpace"
          :gym-id="$route.params.gymId"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import GymSpaceForm from '@/components/gymSpaces/forms/GymSpaceForm'
import { GymSpaceConcern, useGymSpaceConcern } from '@/concerns/GymSpaceConcern'

definePageMeta({ orphanRoute: true })

export default {
  components: { GymSpaceForm },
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
