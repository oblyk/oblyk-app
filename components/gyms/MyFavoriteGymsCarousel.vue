<template>
  <div>
    <div
      v-if="firstLoading"
      class="d-flex overflow-x-auto"
    >
      <v-skeleton-loader
        v-for="index in 3"
        :key="`gym-skeleton-${index}`"
        type="image"
        class="mr-4"
        height="170"
        min-width="250"
      />
    </div>
    <div v-else>
      <gym-carousel
        v-if="favoriteGyms.length > 0"
        :gyms="favoriteGyms"
        :loading-more="loadingMoreData"
        :no-more-data="noMoreDataToLoad"
        :get-function="getFavoriteGyms"
        go-to-spaces
      />
      <v-sheet
        v-else
        class="text-center border rounded pa-4 missing-background"
      >
        {{ $t('components.indoor.addFavoriteGym') }}
      </v-sheet>
    </div>
  </div>
</template>
<script>
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Gym from '~/models/Gym'
import GymCarousel from '~/components/gyms/GymCarousel.vue'

export default {
  name: 'MyFavoriteGymsCarousel',
  components: { GymCarousel },
  mixins: [LoadingMoreHelpers],

  data () {
    return {
      firstLoading: true,
      favoriteGyms: []
    }
  },

  mounted () {
    this.getFavoriteGyms()
  },

  methods: {
    getFavoriteGyms () {
      this.loadingMoreData = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/favorite_gyms', {
          page: this.page,
          per_page: 5
        })
        .then((resp) => {
          for (const follow of resp.data) {
            this.favoriteGyms.push(new Gym({ attributes: follow.followable_object }))
          }
          this.successLoadingMore(resp, 5)
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'user')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.firstLoading = false
          this.finallyMoreIsLoaded()
        })
    }
  }
}
</script>
