<template>
  <div v-if="area">
    <photo-gallery
      v-if="area"
      environnement-type="area"
      :environnement-object="area"
      gallery-type="Area"
      :gallery-id="area.id"
    />
  </div>
</template>

<script>
import PhotoGallery from '@/components/photos/PhotoGallery'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  components: { PhotoGallery },
  props: {
    area: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      areaPhotosMetaTitle: this.$t('meta.areas.area.photos.title', {
        name: this.area?.name,
        region: this.area?.region
      }),
      areaPhotosMetaDescription: this.$t('meta.areas.area.photos.description', {
        name: this.area?.name,
        region: this.area?.region,
        city: this.area?.city
      })
    }
  },

  head () {
    return {
      titleTemplate: this.areaPhotosMetaTitle,
      meta: [
        {
          property: 'og:title',
          content: this.areaPhotosMetaTitle
        },
        {
          name: 'description',
          content: this.areaPhotosMetaDescription
        },
        {
          property: 'og:description',
          content: this.areaPhotosMetaDescription
        },
        {
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.area?.app_path}/photos`
        }
      ]
    }
  }
}
</script>
