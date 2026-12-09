<template>
  <v-container v-if="gym">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.edit') }} {{ gym.name }}
        </h2>
        <gym-form :gym="gym" submit-methode="put" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GymConcern, useGymConcern } from '~/concerns/GymConcern'
import { ProtectedGymConcern } from '~/concerns/ProtectedGymConcern'
import GymForm from '~/components/gyms/forms/GymForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GymForm },
  mixins: [GymConcern, ProtectedGymConcern],

  setup () {
    return useGymConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.gym?.name })
    }
  }
}
</script>
