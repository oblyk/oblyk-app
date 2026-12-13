<template>
  <div>
    <div
      v-if="cragsPending"
      class="mt-2"
    >
      <div v-for="index in 3" :key="`crag-skeleton-${index}`">
        <v-skeleton-loader class="mb-3" type="list-item-avatar-two-line" />
      </div>
    </div>
    <guide-book-paper-crags
      v-else
      :crags-data="crags"
      :guide-book-paper="guideBookPaper"
    />
  </div>
</template>
<script>
import { useApiResource } from '~/composables/useApiResource'
import GuideBookPaperCrags from '~/components/guideBookPapers/GuideBookPaperCrags'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  name: 'GuideBookPaperCragsView',
  components: { GuideBookPaperCrags },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  setup () {
    const { crags, cragsPending, cragsError, refreshCrags } = useApiResource('crags', params => `/public/guide_book_papers/${params.guideBookPaperId}/crags_figures`, { initial: () => [] })
    return { crags, cragsPending, cragsError, refreshCrags }
  },

  data () {
    return {
      guideBookPaperMetaTitle: this.$t('meta.guideBookPapers.guideBookPaper.crags.title', {
        name: this.guideBookPaper?.name
      }),
      guideBookPaperMetaDescription: this.$t('meta.guideBookPapers.guideBookPaper.crags.description', {
        name: this.guideBookPaper?.name
      })
    }
  },

  head () {
    return {
      title: this.guideBookPaperMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.guideBookPaperMetaTitle
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.guideBookPaper.app_path}/crags`
        }
      ]
    }
  }
}
</script>
