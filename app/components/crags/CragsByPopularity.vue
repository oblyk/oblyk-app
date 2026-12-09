<template>
  <div>
    <p class="mb-1 font-weight-medium">
      <v-icon
        start
        color="primary"
      >
        {{ mdiTrendingUp }}
      </v-icon>
      Falaises les plus grimpées
    </p>
    <crag-cover-card
      v-for="(crag, cragIndex) in crags"
      :key="`crag-index-${cragIndex}`"
      :crag="crag"
    />
    <loading-more
      :get-function="getCrags"
      :loading-more="loadingMoreData"
      :no-more-data="noMoreDataToLoad"
    />
  </div>
</template>

<script>
import { mdiTrendingUp } from '@mdi/js'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import LoadingMore from '~/components/layouts/LoadingMore'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CragCoverCard from '~/components/crags/CragCoverCard'

export default {
  name: 'CragsByPopularity',
  components: { CragCoverCard, LoadingMore },
  mixins: [LoadingMoreHelpers],

  setup () {
    return {
      mdiTrendingUp
    }
  },

  data () {
    return {
      loading: true,
      crags: []
    }
  },

  mounted () {
    this.getCrags()
  },

  methods: {
    getCrags () {
      new OblykApi(this.$axios, this.$auth)
        .get('/public/crags', {
          ids: null,
          page: this.page,
          per_page: null,
          order: 'popularity'
        })
        .then((resp) => {
          for (const crag of resp.data) {
            this.crags.push(crag)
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
