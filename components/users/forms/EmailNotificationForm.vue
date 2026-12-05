<template>
  <email-notifiable-list-input v-model="notificationsList" />
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import EmailNotifiableListInput from '@/components/forms/EmailNotifiableListInput'

export default {
  name: 'EmailNotificationForm',
  components: { EmailNotifiableListInput },

  data () {
    return {
      notificationsList: this.$auth.user.email_notifiable_list
    }
  },

  watch: {
    notificationsList () {
      this.updateUser()
    }
  },

  methods: {
    updateUser () {
      new OblykApi(this.$axios, this.$auth)
        .put('/current_users', {
          user: { email_notifiable_list: this.notificationsList }
        })
        .then(() => {
          this.$auth.fetchUser()
        })
    }
  }
}
</script>
