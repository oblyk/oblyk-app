<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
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
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import ContestForm from '~/components/contests/forms/ContestForm'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { IndoorSubscriptionLockAlert, ContestForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Créer un contest'
      },
      en: {
        metaTitle: 'Create contest'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.contests'),
          to: `${this.gym?.app_paths?.admin}/contests`,
          exact: true
        },
        {
          title: this.$t('actions.new'),
          to: `${this.gym?.app_paths?.admin}/contests/new`,
          exact: true
        }
      ]
    }
  }
}
</script>
