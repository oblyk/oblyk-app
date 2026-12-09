<template>
  <div>
    <p class="mb-1 font-weight-medium">
      <v-icon
        start
        color="primary"
      >
        {{ mdiTrendingUp }}
      </v-icon>
      Salles populaires
    </p>
    <gym-cover-card
      v-for="(gym, gymIndex) in gyms"
      :key="`gym-index-${gymIndex}`"
      :gym="gym"
    />
    <loading-more
      :get-function="getGyms"
      :loading-more="loadingMoreData"
      :no-more-data="noMoreDataToLoad"
    />
  </div>
</template>

<script>
import { mdiTrendingUp } from '@mdi/js'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import LoadingMore from '~/components/layouts/LoadingMore'
import GymCoverCard from '~/components/gyms/GymCoverCard'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymsByPopularity',
  components: { GymCoverCard, LoadingMore },
  mixins: [LoadingMoreHelpers],

  setup () {
    return {
      mdiTrendingUp
    }
  },

  data () {
    return {
      loading: true,
      gyms: []
    }
  },

  mounted () {
    this.getGyms()
  },

  methods: {
    getGyms () {
      new OblykApi(this.$axios, this.$auth)
        .get('/gyms', {
          ids: null,
          page: this.page,
          per_page: null,
          order: 'popularity'
        })
        .then((resp) => {
          for (const gym of resp.data) {
            this.gyms.push(gym)
          }
          this.successLoadingMore(resp)
        })
        .catch(() => {
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loading = false
          this.finallyMoreIsLoaded()
        })
    }
  }
}
</script>
