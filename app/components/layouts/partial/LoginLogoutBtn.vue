<template>
  <div>
    <v-list-item
      v-if="$auth.loggedIn"
      link
      @click="disconnected()"
    >
      <template #prepend>
        <v-icon>{{ mdiLogout }}</v-icon>
      </template>
      <v-list-item-title>
        {{ $t("components.layout.appBar.logOut") }}
      </v-list-item-title>
    </v-list-item>

    <client-only>
      <v-list-item
        v-if="!$auth.loggedIn"
        link
        :to="signInRouteFrom($route)"
      >
        <template #prepend>
          <v-icon>{{ mdiLogin }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t("components.layout.appBar.login") }}
        </v-list-item-title>
      </v-list-item>

      <v-list-item
        v-if="!$auth.loggedIn"
        link
        :to="`/sign-up?back_to=${$route.fullPath}`"
      >
        <template #prepend>
          <v-icon>{{ mdiAccountPlus }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t("actions.signUp") }}
        </v-list-item-title>
      </v-list-item>
    </client-only>
  </div>
</template>

<script>
import { mdiAccountPlus, mdiLogin, mdiLogout } from '@mdi/js'
import { signInRouteFrom } from '~/services/session/session'

export default {
  name: 'LoginLogoutBtn',

  setup () {
    return {
      mdiAccountPlus,
      mdiLogin,
      mdiLogout,
      signInRouteFrom
    }
  },

  methods: {
    async disconnected () {
      this.$cable.unsubscribe('NotificationChannel')
      this.$cable.unsubscribe('FetchUserChannel')
      await this.$auth.logout('local')
    }
  }
}
</script>
