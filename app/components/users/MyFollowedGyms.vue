<template>
  <div>
    <h3 class="mb-2">
      <v-icon
        class="mr-2 mb-2"
      >
        {{ mdiOfficeBuilding }}
      </v-icon>
      {{ $t('components.user.myFollowedGym', gyms.length) }}
    </h3>
    <v-sheet class="rounded pa-1">
      <v-row>
        <v-col
          v-for="(gym, index) in gyms"
          :key="`gym-${index}`"
          cols="12"
          md="6"
          lg="4"
          class="py-0 py-lg-3"
        >
          <gym-small-card
            :gym="gym"
            :callback="callback ? callback : null"
            small
            go-to-spaces
          />
        </v-col>

        <loading-more
          :loading-more="loadingMoreData"
          :no-more-data="noMoreDataToLoad"
          :get-function="getGyms"
        />

        <p
          v-if="gyms.length === 0 && loadingGyms === false"
          class="text-center text-disabled mt-5 mb-5"
        >
          {{ $t('components.user.myFavoriteGymsEmpty') }}
        </p>
      </v-row>
    </v-sheet>
  </div>
</template>

<script>
import { mdiOfficeBuilding } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymSmallCard from '~/components/gyms/GymSmallCard.vue'
import LoadingMore from '~/components/layouts/LoadingMore.vue'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'

export default {
  name: 'MyFollowedGyms',
  components: { LoadingMore, GymSmallCard },
  mixins: [LoadingMoreHelpers],

  props: {
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiOfficeBuilding
    }
  },

  data () {
    return {
      gyms: [],
      loadingGyms: true
    }
  },

  mounted () {
    this.getGyms()
  },

  methods: {
    getGyms () {
      this.loadingGyms = true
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
