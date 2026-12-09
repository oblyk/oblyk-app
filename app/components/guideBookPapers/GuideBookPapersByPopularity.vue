<template>
  <div>
    <p class="mb-1 font-weight-medium">
      <v-icon
        start
        color="primary"
      >
        {{ mdiTrendingUp }}
      </v-icon>
      Topo populaire
    </p>
    <guide-book-paper-small-card
      v-for="(guideBookPaper, guideBookPaperIndex) in guideBookPapers"
      :key="`guideBookPaper-index-${guideBookPaperIndex}`"
      small
      :guide-book-paper="guideBookPaper"
      class="mb-1"
    />
    <loading-more
      :get-function="getGuideBooks"
      :loading-more="loadingMoreData"
      :no-more-data="noMoreDataToLoad"
    />
  </div>
</template>

<script>
import { mdiTrendingUp } from '@mdi/js'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import LoadingMore from '~/components/layouts/LoadingMore'
import GuideBookPaperSmallCard from '~/components/guideBookPapers/GuideBookPaperSmallCard'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GuideBookPapersByPopularity',
  components: { GuideBookPaperSmallCard, LoadingMore },
  mixins: [LoadingMoreHelpers],

  setup () {
    return {
      mdiTrendingUp
    }
  },

  data () {
    return {
      loading: true,
      guideBookPapers: []
    }
  },

  mounted () {
    this.getGuideBooks()
  },

  methods: {
    getGuideBooks () {
      new OblykApi(this.$axios, this.$auth)
        .get('/public/guide_book_papers', {
          ids: null,
          page: this.page,
          per_page: null,
          order: 'popularity'
        })
        .then((resp) => {
          for (const guideBook of resp.data) {
            this.guideBookPapers.push(guideBook)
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
