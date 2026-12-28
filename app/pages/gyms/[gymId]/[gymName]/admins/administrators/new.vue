<template>
  <div>
    <page-header :title="$t('actions.addMember')" />
    <v-container v-if="gym">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-administrator-form
            :gym="gym"
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import GymAdministratorForm from '~/components/gymAdministrators/forms/gymAdministratorForm.vue'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymAdministratorForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.administrators.new.title')
    }
  }
}
</script>
