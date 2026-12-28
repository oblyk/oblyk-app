<template>
  <div>
    <page-header
      :title="$t('actions.changeBanner')"
      :back-to="gym?.app_path"
    />
    <v-container v-if="gym">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-image-form
            :gym="gym"
            upload-type="banner"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymConcern, useGymConcern } from '~/concerns/GymConcern'
import { ProtectedGymConcern } from '~/concerns/ProtectedGymConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymImageForm from '~/components/gyms/forms/GymImageForm'

definePageMeta({ inBackStack: false, orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GymImageForm },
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
