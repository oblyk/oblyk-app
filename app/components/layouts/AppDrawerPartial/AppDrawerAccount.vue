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
    >
      <template #prepend>
        <v-icon>
          {{ mdiLogin }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.login') }}
      </v-list-item-title>
    </v-list-item>

    <v-list-item
      :to="`/sign-up?back_to=${$route.fullPath}`"
    >
      <template #prepend>
        <v-icon>
          {{ mdiAccountPlus }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.signUp') }}
      </v-list-item-title>
    </v-list-item>
  </v-list>
</template>

<script>
import { mdiLogin, mdiAccountPlus } from '@mdi/js'

export default {
  name: 'AppDrawerAccount',

  setup () {
    return {
      mdiLogin,
      mdiAccountPlus
    }
  }
}
</script>
