<template>
  <div>
    <page-header :title="$t('actions.editName', { name: gymAdministrator?.user?.first_name || gymAdministrator?.requested_email || '…' })" />
    <spinner v-if="!gymAdministrator" />

    <v-container v-if="gymAdministrator">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-administrator-form
            :gym="gymAdministrator.gym"
            :gym-administrator="gymAdministrator"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymAdministratorConcern, useGymAdministratorConcern } from '~/concerns/GymAdministratorConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import GymAdministratorForm from '~/components/gymAdministrators/forms/gymAdministratorForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymAdministratorForm, Spinner },
  mixins: [GymAdministratorConcern],

  setup () {
    return useGymAdministratorConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.administrators.gymAdministrator.edit.title')
    }
  }
}
</script>
