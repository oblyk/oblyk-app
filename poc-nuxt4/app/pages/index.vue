<template>
  <v-container>
    <h1 class="text-h5 mb-4">
      {{ $t('welcome') }} — socle Nuxt 4
    </h1>

    <v-card class="mb-4" variant="outlined">
      <v-card-title>
        <v-icon :icon="mdiCheckCircle" color="green" class="mr-2" />
        Rendu serveur et API
      </v-card-title>
      <v-card-text>
        <p>API : <code>{{ apiUrl }}</code></p>
        <p v-if="figures">
          {{ figures.all.crags_count }} falaises, {{ figures.all.gyms_count }} salles
          (chargé par <code>OblykApi</code> dans <code>useAsyncData</code>, rendu {{ renderedOn }})
        </p>
        <p v-else-if="error" class="text-error">
          Erreur API : {{ error }}
        </p>
        <p>Connexion : {{ $auth.loggedIn ? `connecté·e (${$auth.user.first_name})` : 'non connecté·e' }}</p>
        <p>
          <nuxt-link to="/sign-in">Connexion</nuxt-link> ·
          <nuxt-link to="/poc/session">Session (page protégée)</nuxt-link> ·
          <nuxt-link to="/poc/admin">Admin</nuxt-link>
        </p>
      </v-card-text>
    </v-card>

    <v-card class="mb-4" variant="outlined">
      <v-card-title>i18n (vue-i18n 11, mode legacy)</v-card-title>
      <v-card-text>
        <p>$t : {{ $t('actions.save') }}</p>
        <p>$t avec paramètre : {{ $t('actions.editName', { name: 'Céüse' }) }}</p>
        <p>$tc : {{ tcResult }}</p>
        <p>Bloc i18n du composant : {{ $t('localMessage') }}</p>
      </v-card-text>
    </v-card>

    <v-card class="mb-4" variant="outlined">
      <v-card-title>Bus et Vuetify</v-card-title>
      <v-card-text>
        <v-btn color="primary" @click="$bus.emit('pocPing', 'pong', 2)">
          Émettre sur le bus
        </v-btn>
        <span class="ml-4">Reçu : {{ busReceived || '—' }}</span>
        <p class="mt-2">
          Mobile ($vuetify.display.mobile) : {{ $vuetify.display.mobile }}
        </p>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mdiCheckCircle } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'
import { PocHeadMixin } from '~/poc/PocHeadMixin'

export default {
  name: 'PocIndex',
  mixins: [PocHeadMixin],

  i18n: {
    messages: {
      fr: { localMessage: 'message déclaré dans le composant' },
      en: { localMessage: 'message declared in the component' }
    }
  },

  async setup () {
    const { $axios, $auth } = useNuxtApp()
    const { data: figures, error } = await useAsyncData('poc-figures', () => {
      return new OblykApi($axios, $auth).get('/figures').then(resp => resp.data)
    })
    return { figures, error, renderedOn: import.meta.server ? 'côté serveur' : 'côté client' }
  },

  data () {
    return {
      apiUrl: AppEnv.apiUrl,
      busReceived: null,
      mdiCheckCircle
    }
  },

  computed: {
    tcResult () {
      try {
        return this.$tc('common.holdsCount', 3, { count: 3 })
      } catch (e) {
        return `indisponible (${e.message})`
      }
    }
  },

  mounted () {
    this.$bus.on('pocPing', this.onPing)
  },

  beforeUnmount () {
    this.$bus.off('pocPing', this.onPing)
  },

  methods: {
    onPing (a, b) {
      this.busReceived = `${a} ${b}`
    }
  }
}
</script>
