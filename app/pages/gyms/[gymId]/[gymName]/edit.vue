<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: gym?.name || '…' })"
      :back-to="gym?.app_path"
    />
    <v-container v-if="gym">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-form :gym="gym" submit-methode="put" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymConcern, useGymConcern } from '~/concerns/GymConcern'
import { ProtectedGymConcern } from '~/concerns/ProtectedGymConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymForm from '~/components/gyms/forms/GymForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GymForm },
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
