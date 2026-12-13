<template>
  <v-row>
    <v-col>
      <photo-gallery
        gallery-type="GuideBookPaper"
        :gallery-id="guideBookPaper.id"
      />
    </v-col>
  </v-row>
</template>

<script>
import PhotoGallery from '@/components/photos/PhotoGallery'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  name: 'GuideBookPaperPhotosView',
  components: { PhotoGallery },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      guideBookPaperMetaTitle: this.$t('meta.guideBookPapers.guideBookPaper.photos.title', {
        name: this.guideBookPaper?.name
      }),
      guideBookPaperMetaDescription: this.$t('meta.guideBookPapers.guideBookPaper.photos.description', {
        name: this.guideBookPaper?.name
      })
    }
  },

  head () {
    return {
      title: this.guideBookPaperMetaTitle,
      meta: [
        {
          name: 'description',
          content: this.guideBookPaperMetaDescription
        },
        {
          property: 'og:title',
          content: this.guideBookPaperMetaTitle
        },
        {
          property: 'og:description',
          content: this.guideBookPaperMetaDescription
        },
        {
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.guideBookPaper.app_path}/photos`
        }
      ]
    }
  }
}
</script>
