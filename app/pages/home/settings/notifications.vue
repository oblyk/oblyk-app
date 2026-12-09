<template>
  <div>
    <page-header
      :title="$t('components.user.notificationSetting')"
      back-to="/home/settings"
    />

    <v-container class="pt-6">
      <div
        v-if="currentUser"
        class="px-3"
      >
        <newsletter-subscribe-switch-form :user="currentUser" />
        <p class="mt-2 mb-4">
          <u>
            {{ $t('components.user.emailNotification') }}
          </u>
        </p>
        <email-notification-form :user="currentUser" />

        <gym-emailing-report-form
          v-if="currentUser.administered_gyms.length > 0"
          :user="currentUser"
        />
      </div>
      <v-skeleton-loader
        v-else
        type="article"
      />
    </v-container>
  </div>
</template>

<script>
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import NewsletterSubscribeSwitchForm from '~/components/users/forms/NewsletterSubscribeSwitchForm'
import EmailNotificationForm from '~/components/users/forms/EmailNotificationForm'
import GymEmailingReportForm from '~/components/users/forms/GymEmailingReportForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, GymEmailingReportForm, EmailNotificationForm, NewsletterSubscribeSwitchForm },
  mixins: [CurrentUserConcern],

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Mes paramètres de notification'
      },
      en: {
        metaTitle: 'My notification parameters'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>
