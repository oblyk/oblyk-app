<template>
  <v-container class="common-page-container">
    <v-sheet
      class="mt-2 pa-4"
      rounded
    >
      <v-row class="align-center">
        <v-col class="shrink">
          <v-avatar :size="70">
            <v-icon size="x-large">
              {{ mdiTimerSandEmpty }}
            </v-icon>
          </v-avatar>
        </v-col>
        <v-col class="grow">
          <p class="mb-4">
            {{ $t('components.session.sessionExpired') }}
          </p>
          <v-btn
            variant="outlined"
            to="/"
          >
            <v-icon start>
              {{ mdiArrowLeft }}
            </v-icon>
            {{ $t('common.pages.thanks.action') }}
          </v-btn>
          <v-btn
            variant="outlined"
            to="/sign-in"
          >
            <v-icon start>
              {{ mdiLogin }}
            </v-icon>
            {{ $t('actions.signIn') }}
          </v-btn>
        </v-col>
      </v-row>
    </v-sheet>
  </v-container>
</template>
<script>
import { mdiTimerSandEmpty, mdiLogin, mdiArrowLeft } from '@mdi/js'

export default {
  setup () {
    return {
      mdiTimerSandEmpty,
      mdiLogin,
      mdiArrowLeft
    }
  },

  head () {
    return {
      title: 'Votre session a expirée',
      meta: [
        { hid: 'robots', name: 'robots', content: 'noindex' }
      ]
    }
  }
}
</script>
