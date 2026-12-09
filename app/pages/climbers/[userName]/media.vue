<template>
  <div>
    <user-media-tabs :user="user" />
    <div>
      <div
        v-if="!currentUserCanSeeMedias()"
        class="text-center mt-10 mb-10"
      >
        <p class="mb-4">
          <v-icon size="large">
            {{ mdiLock }}
          </v-icon>
        </p>
        <p class="mb-4">
          {{ $t('components.user.privateMedia', { name: user.first_name }) }}<br>
          {{ $t('components.user.subscribeToSee') }}
        </p>
      </div>
      <div v-else>
        <nuxt-page :user="user" />
      </div>
    </div>
  </div>
</template>

<script>
import { mdiLock } from '@mdi/js'
import { SubscribeConcern } from '~/concerns/SubscribeConcern'
import UserMediaTabs from '~/components/users/layouts/UserMediaTabs'

definePageMeta({ scrollToTop: true })

export default {
  components: { UserMediaTabs },
  mixins: [SubscribeConcern],
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiLock
    }
  },

  methods: {
    currentUserCanSeeMedias () {
      // If user have public profil
      if (this.user.public_profile) { return true }

      // If current user is subscribed to user
      return (this.$auth.loggedIn && this.iAmSubscribedToThis('User', this.user.id) === 'subscribe')
    }
  }
}
</script>
