<template>
  <v-container class="common-page-container">
    <h3 v-if="gymName">
      {{ gymName }}
    </h3>
    <v-sheet
      class="mt-2 pa-4"
      rounded
    >
      <v-row class="align-center">
        <v-col class="shrink">
          <v-avatar
            color="red-lighten-4"
            :size="70"
          >
            <v-icon
              size="x-large"
              color="red-darken-2"
            >
              {{ mdiCancel }}
            </v-icon>
          </v-avatar>
        </v-col>
        <v-col class="grow">
          <div
            v-if="role"
            class="ma-0"
          >
            Vous devez avoir le droit <v-chip>{{ $t(`models.roles.${role}`) }}</v-chip> pour accéder à cette ressource.
          </div>
          <p
            v-else
            class="ma-0"
          >
            Vous n'avez pas les droits nécessaire pour accéder à cette ressource.
          </p>
        </v-col>
      </v-row>
    </v-sheet>
  </v-container>
</template>
<script>
import { mdiCancel } from '@mdi/js'
import { internalPath } from '~/services/session/session'

export default {
  setup () {
    return {
      mdiCancel
    }
  },

  data () {
    return {
      role: null,
      gymName: null
    }
  },

  head () {
    return {
      title: 'Droits requis',
      meta: [
        { name: 'robots', content: 'noindex' }
      ]
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.role = urlParams.get('role')
    this.gymName = urlParams.get('gym_name')

    // Page refused while the session was not loaded: come back to it once the browser restores the session
    const redirectTo = internalPath(urlParams.get('redirect_to'))
    if (redirectTo) {
      this.$watch('$auth.loggedIn', (loggedIn) => {
        if (loggedIn) { this.$router.replace(redirectTo) }
      }, { immediate: true })
    }
  }
}
</script>
