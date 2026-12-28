<template>
  <div>
    <page-header :title="$t('meta.gyms.gym.admins.openers.new.title')" />
    <v-container v-if="gym">
      <gym-opener-form
        :gym="gym"
        submit-methode="post"
      />
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymOpenerForm from '~/components/gyms/forms/GymOpenerForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymOpenerForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.openers.new.title')
    }
  }
}
</script>
