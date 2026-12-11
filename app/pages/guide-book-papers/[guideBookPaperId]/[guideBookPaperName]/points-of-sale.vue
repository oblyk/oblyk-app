<template>
  <v-card class="full-height">
    <guide-book-paper-place-of-sale :guide-book-paper="guideBookPaper" />
  </v-card>
</template>

<script>
import GuideBookPaperPlaceOfSale from '@/components/guideBookPapers/GuideBookPaperPlaceOfSales'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  components: {
    GuideBookPaperPlaceOfSale
  },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.guideBookPaper.pointsOfSale.title', { name: this.guideBookPaper.name }),
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.$t('meta.guideBookPapers.guideBookPaper.pointsOfSale.description', { name: this.guideBookPaper.name })
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.$t('meta.guideBookPapers.guideBookPaper.pointsOfSale.title', { name: this.guideBookPaper.name })
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.$t('meta.guideBookPapers.guideBookPaper.pointsOfSale.description', { name: this.guideBookPaper.name })
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.guideBookPaper.app_path}/points-of-sales`
        }
      ]
    }
  }
}
</script>
