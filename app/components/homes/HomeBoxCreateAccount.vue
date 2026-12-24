<template>
  <div class="text-center my-7">
    <h2 class="text-headline-medium mb-3 font-weight-bold">
      {{ $t('home.createAccount.title') }}
    </h2>
    <p class="mb-4" v-html="$t('home.createAccount.body', { count: climbersCount.toLocaleString() })" />
    <div>
      <v-btn
        elevation="0"
        color="primary"
        to="/sign-up?back_to=/oblyk"
      >
        {{ $t('actions.createFreeAccount') }}
      </v-btn>
    </div>
    <div>
      <v-btn
        variant="text"
        size="small"
        :to="signInRouteFrom($route)"
      >
        {{ $t('actions.signIn') }}
      </v-btn>
    </div>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import { signInRouteFrom } from '~/services/session/session'

export default {
  name: 'HomeBoxCreateAccount',

  setup () {
    return { signInRouteFrom }
  },

  data () {
    return {
      climbersCount: '...'
    }
  },

  mounted () {
    this.getClimberCount()
  },

  methods: {
    getClimberCount () {
      new OblykApi(this.$axios, this.$auth)
        .get('/micro_stats', { figures: ['climbers_count'] })
        .then((resp) => {
          const climber = resp.data.climbers_count
          this.climbersCount = Math.floor(climber / 100) * 100
        })
    }
  }
}
</script>
