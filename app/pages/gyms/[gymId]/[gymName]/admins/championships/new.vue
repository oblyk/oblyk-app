<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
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
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import ChampionshipForm from '~/components/championships/forms/ChampionshipForm.vue'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { IndoorSubscriptionLockAlert, ChampionshipForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Créer un championnat'
      },
      en: {
        metaTitle: 'Create championship'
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
          title: this.$t('components.gymAdmin.championships'),
          to: `${this.gym?.app_paths?.admin}/contests`,
          exact: true
        },
        {
          title: this.$t('actions.new'),
          to: `${this.gym?.app_paths?.admin}/championships/new`,
          exact: true
        }
      ]
    }
  }
}
</script>
