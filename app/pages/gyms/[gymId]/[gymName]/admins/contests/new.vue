<template>
  <div>
    <page-header :title="$t('meta.gyms.gym.admins.contests.new.title')" />
    <v-container v-if="gym">
      <indoor-subscription-lock-alert
        v-if="gym.plan === 'free'"
        feature="contest"
        :gym="gym"
      />
      <contest-form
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
import ContestForm from '~/components/contests/forms/ContestForm'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, IndoorSubscriptionLockAlert, ContestForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.contests.new.title')
    }
  }
}
</script>
