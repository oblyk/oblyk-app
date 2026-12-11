<template>
  <v-container v-if="gym">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.changeBanner') }}
        </h2>
        <gym-image-form
          :gym="gym"
          upload-type="banner"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GymConcern, useGymConcern } from '~/concerns/GymConcern'
import { ProtectedGymConcern } from '~/concerns/ProtectedGymConcern'
import GymImageForm from '~/components/gyms/forms/GymImageForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GymImageForm },
  mixins: [GymConcern, ProtectedGymConcern],

  setup () {
    return useGymConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.banner.title')
    }
  }
}
</script>
