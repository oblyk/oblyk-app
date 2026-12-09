<template>
  <div>
    <spinner v-if="loadingGyms" />

    <div v-if="!loadingGyms">
      <v-row>
        <v-col
          v-for="(gym, index) in gyms"
          :key="`gym-${index}`"
          cols="12"
          md="6"
          lg="4"
        >
          <gym-small-card :gym="gym" />
        </v-col>
      </v-row>

      <loading-more
        :loading-more="loadingMoreData"
        :no-more-data="noMoreDataToLoad"
        :get-function="getFavoriteGyms"
      />

      <p
        v-if="gyms.length === 0"
        class="text-center text-disabled mt-5 mb-5"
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
import GymSmallCard from '~/components/gyms/GymSmallCard.vue'
import LoadingMore from '~/components/layouts/LoadingMore.vue'

definePageMeta({ middleware: ['auth'] })

export default {
  components: {
    LoadingMore,
    GymSmallCard,
    Spinner
  },
  mixins: [
    LoadingMoreHelpers
  ],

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
            this.gyms.push(follow.followable_object)
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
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
