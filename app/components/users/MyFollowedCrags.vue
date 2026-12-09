<template>
  <div>
    <h3 class="mb-2">
      <v-icon
        class="mr-2 mb-2"
      >
        {{ mdiTerrain }}
      </v-icon>
      {{ $t('components.user.myFollowedCrag', crags.length) }}
    </h3>
    <v-sheet class="rounded pa-1">
      <v-row>
        <v-col
          v-for="(crag, index) in crags"
          :key="`crag-${index}`"
          cols="12"
          md="6"
          lg="4"
          class="py-0 py-lg-3"
        >
          <crag-small-card
            :crag="crag"
            :callback="callback"
            small
          />
        </v-col>

        <loading-more
          :loading-more="loadingMoreData"
          :no-more-data="noMoreDataToLoad"
          :get-function="getCrags"
        />

        <p
          v-if="crags.length === 0 && loadingCrags === false"
          class="text-center text-disabled mt-5 mb-5"
        >
          {{ $t('components.user.myFavoriteCragsEmpty') }}
        </p>
      </v-row>
    </v-sheet>
  </div>
</template>

<script>
import { mdiTerrain } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import LoadingMore from '~/components/layouts/LoadingMore'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import CragSmallCard from '~/components/crags/CragSmallCard'

export default {
  name: 'MyFollowedCrags',
  components: { CragSmallCard, LoadingMore },
  mixins: [LoadingMoreHelpers],

  props: {
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiTerrain
    }
  },

  data () {
    return {
      crags: [],
      loadingCrags: true
    }
  },

  mounted () {
    this.getCrags()
  },

  methods: {
    getCrags () {
      this.loadingCrags = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/favorite_crags', {
          page: this.page
        })
        .then((resp) => {
          for (const follow of resp.data) {
            this.crags.push(follow.followable_object)
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingCrags = false
          this.finallyMoreIsLoaded()
        })
    }
  }
}
</script>
