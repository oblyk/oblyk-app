<template>
  <div>
    <spinner v-if="loadingGyms" />

    <div v-if="!loadingGyms">
      <div class="row">
        <div
          v-for="(gym, index) in gyms"
          :key="`gym-${index}`"
          class="col-12 col-md-6 col-lg-4"
        >
          <gym-small-card :gym="gym" />
        </div>
      </div>

      <loading-more
        :loading-more="loadingMoreData"
        :no-more-data="noMoreDataToLoad"
        :get-function="getFavoriteGyms"
      />

      <p
        v-if="gyms.length === 0"
        class="text-center text--disabled mt-5 mb-5"
      >
        {{ $t('components.user.myFavoriteGymsEmpty') }}
      </p>
    </div>
  </div>
</template>

<script>
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import Spinner from '~/components/layouts/Spiner.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Gym from '~/models/Gym'
import GymSmallCard from '~/components/gyms/GymSmallCard.vue'
import LoadingMore from '~/components/layouts/LoadingMore.vue'

export default {
  components: {
    LoadingMore,
    GymSmallCard,
    Spinner
  },
  mixins: [
    LoadingMoreHelpers
  ],
  middleware: ['auth'],

  data () {
    return {
      loadingGyms: true,
      gyms: []
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Mes salles'
      },
      en: {
        metaTitle: 'My gyms'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  mounted () {
    this.getFavoriteGyms()
  },

  methods: {
    getFavoriteGyms () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/favorite_gyms', {
          page: this.page,
          per_page: 25
        })
        .then((resp) => {
          for (const follow of resp.data) {
            this.gyms.push(new Gym({ attributes: follow.followable_object }))
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'user')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingGyms = false
          this.finallyMoreIsLoaded()
        })
    }
  }
}
</script>
