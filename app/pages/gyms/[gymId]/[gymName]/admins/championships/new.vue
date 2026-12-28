<template>
  <div>
    <page-header :title="$t('meta.gyms.gym.admins.championships.new.title')" />
    <v-container v-if="gym">
      <indoor-subscription-lock-alert
        v-if="gym.plan === 'free'"
        feature="championship"
        :gym="gym"
      />
      <championship-form
        v-else
        :gym="gym"
        submit-methode="post"
      />
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import ChampionshipForm from '~/components/championships/forms/ChampionshipForm.vue'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, IndoorSubscriptionLockAlert, ChampionshipForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.championships.new.title')
    }
  }
}
</script>
