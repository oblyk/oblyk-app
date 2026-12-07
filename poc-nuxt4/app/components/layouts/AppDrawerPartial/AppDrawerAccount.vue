<!-- Port Vuetify 4 de components/layouts/AppDrawerPartial/AppDrawerAccount.vue -->
<template>
  <v-list
    v-if="!$auth.loggedIn"
    nav
    density="compact"
  >
    <v-list-subheader>
      {{ $t('components.layout.appDrawer.subHeaders.account') }}
    </v-list-subheader>

    <v-list-item
      :to="`/sign-in?back_to=${$route.fullPath}`"
      :prepend-icon="mdiLogin"
      :title="$t('components.layout.appDrawer.login')"
    />

    <v-list-item
      :to="`/sign-up?back_to=${$route.fullPath}`"
      :prepend-icon="mdiAccountPlus"
      :title="$t('components.layout.appDrawer.signUp')"
    />
  </v-list>
</template>

<script>
import { mdiLogin, mdiAccountPlus } from '@mdi/js'

export default {
  name: 'AppDrawerAccount',

  data () {
    return {
      mdiLogin,
      mdiAccountPlus
    }
  }
}
</script>
