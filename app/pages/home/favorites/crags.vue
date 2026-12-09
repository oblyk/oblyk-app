<template>
  <div>
    <spinner v-if="loadingCrags" />

    <div v-if="!loadingCrags">
      <v-row>
        <v-col
          v-for="(crag, index) in crags"
          :key="`crag-${index}`"
          cols="12"
          md="6"
          lg="4"
        >
          <crag-small-card :crag="crag" />
        </v-col>
      </v-row>

      <loading-more
        :loading-more="loadingMoreData"
        :no-more-data="noMoreDataToLoad"
        :get-function="getFavoriteCrags"
      />

      <p
        v-if="crags.length === 0"
        class="text-center text-disabled mt-5 mb-5"
      >
        {{ $t('components.user.myFavoriteCragsEmpty') }}
      </p>
    </div>
  </div>
</template>

<script>
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import Spinner from '~/components/layouts/Spiner.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CragSmallCard from '~/components/crags/CragSmallCard.vue'
import LoadingMore from '~/components/layouts/LoadingMore.vue'

definePageMeta({ middleware: ['auth'] })

export default {
  components: {
    LoadingMore,
    CragSmallCard,
    Spinner
  },
  mixins: [
    LoadingMoreHelpers
  ],

  data () {
    return {
      loadingCrags: true,
      crags: []
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Mes falaises'
      },
      en: {
        metaTitle: 'My crags'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  mounted () {
    this.getFavoriteCrags()
  },

  methods: {
    getFavoriteCrags () {
      this.moreIsBeingLoaded()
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
