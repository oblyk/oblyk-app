<template>
  <v-container class="common-page-container">
    <p class="text--disabled my-15 text-center">
      {{ $t('common.loading') }}
    </p>
  </v-container>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymRoute from '~/models/GymRoute'

export default {
  mounted () {
    this.getRoute()
  },

  methods: {
    getRoute () {
      const params = this.$route.params.gymAndRouteId.split('-')
      const gymId = params[0]
      const gymRouteId = params[1]
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${gymId}/gym_routes/${gymRouteId}`)
        .then((resp) => {
          const gymRoute = new GymRoute({ attributes: resp.data })
          this.$router.push(gymRoute.pathInSpace)
        })
    }
  }
}
</script>
