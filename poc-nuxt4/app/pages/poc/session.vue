<template>
  <v-container>
    <h1 class="text-h5 mb-4">
      Session (page protégée par le middleware « auth »)
    </h1>

    <v-card variant="outlined" class="mb-4">
      <v-card-text>
        <p>Connecté·e : <strong>{{ $auth.user.first_name }} {{ $auth.user.last_name }}</strong> ({{ $auth.user.email }})</p>
        <p>super_admin : {{ $auth.user.super_admin }}</p>
        <p>Jeton expire : {{ formatTime(tokenExpiration) }} — jeton de rafraîchissement : {{ formatTime(refreshTokenExpiration) }}</p>
        <p>Jeton : <code>{{ tokenPreview }}</code></p>
        <p>Store Pinia « notification » : nouvelle notification = {{ notificationStore.haveNewNotification }}</p>
        <p>Store Pinia « likes » : {{ Object.keys(likesStore.storedLikes || {}).length }} types de likes chargés</p>
      </v-card-text>
    </v-card>

    <v-card variant="outlined" class="mb-4">
      <v-card-title>Tests</v-card-title>
      <v-card-text>
        <div class="d-flex flex-wrap ga-2 mb-2">
          <v-btn variant="tonal" @click="protectedCall">
            Appel protégé
          </v-btn>
          <v-btn variant="tonal" @click="breakTokenThenCall">
            Jeton invalide puis appel protégé
          </v-btn>
          <v-btn variant="tonal" @click="refresh">
            Rafraîchir le jeton
          </v-btn>
          <v-btn variant="tonal" @click="fetchUser">
            fetchUser
          </v-btn>
          <v-btn variant="tonal" to="/poc/admin">
            Page admin
          </v-btn>
          <v-btn color="error" variant="tonal" @click="$auth.logout()">
            Se déconnecter
          </v-btn>
        </div>
        <pre class="text-caption">{{ log.join('\n') }}</pre>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import { useNotificationStore } from '~/stores/notification'
import { useLikesStore } from '~/stores/likes'

// Options de page Nuxt 2 (`middleware: ['auth']`) → definePageMeta, ici dans un <script> classique
definePageMeta({ middleware: ['auth'] })

export default {
  data () {
    return {
      log: [],
      notificationStore: useNotificationStore(),
      likesStore: useLikesStore()
    }
  },

  head () {
    return { title: `Session de ${this.$auth.user ? this.$auth.user.first_name : '?'}` }
  },

  computed: {
    tokenExpiration () { return this.$auth.$storage.getUniversal('_token_expiration.local') },
    refreshTokenExpiration () { return this.$auth.$storage.getUniversal('_refresh_token_expiration.local') },
    tokenPreview () {
      const token = this.$auth.$storage.getUniversal('_token.local') || ''
      return `${token.slice(0, 20)}…${token.slice(-8)}`
    }
  },

  methods: {
    formatTime (ms) {
      return ms ? new Date(Number(ms)).toLocaleString() : '—'
    },

    write (line) {
      this.log.unshift(`${new Date().toLocaleTimeString()} ${line}`)
    },

    protectedCall () {
      return new OblykApi(this.$axios, this.$auth)
        .get('/notifications/unread_count')
        .then((resp) => { this.write(`Appel protégé OK : ${resp.data} notification(s) non lue(s)`) })
        .catch((err) => { this.write(`Appel protégé en erreur : ${err.message}`) })
    },

    breakTokenThenCall () {
      // Simule un jeton refusé par l'API (401) : l'intercepteur de $axios doit rafraîchir puis rejouer
      this.$auth.$storage.setUniversal('_token.local', 'Bearer jeton.invalide.poc')
      this.write('Jeton remplacé par un jeton invalide')
      return this.protectedCall()
    },

    refresh () {
      return this.$auth.refreshTokens()
        .then(() => { this.write('Jeton rafraîchi') })
        .catch((err) => { this.write(`Rafraîchissement en erreur : ${err.message}`) })
    },

    fetchUser () {
      return this.$auth.fetchUser()
        .then(() => { this.write(`fetchUser OK : ${this.$auth.user.first_name}`) })
        .catch((err) => { this.write(`fetchUser en erreur : ${err.message}`) })
    }
  }
}
</script>
