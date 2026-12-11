<template>
  <photo-gallery
    v-if="user"
    gallery-type="User"
    :gallery-id="user.uuid"
  />
</template>

<script>
import PhotoGallery from '~/components/photos/PhotoGallery.vue'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PhotoGallery },
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  head () {
    return {
      title: this.userMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.userMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.userMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.userMetaDescription },
        { hid: 'og:url', property: 'og:url', content: this.userMetaUrl }
      ]
    }
  },

  computed: {
    userMetaTitle () {
      return this.$t('meta.climbers.user.media.photos.title', { name: this.user?.first_name })
    },
    userMetaDescription () {
      return this.$t('meta.climbers.user.media.photos.description', { name: this.user?.first_name })
    },
    userMetaUrl () {
      if (this.user) {
        return `${AppEnv.appUrl}${this.user?.app_path}/media/photos`
      }
      return ''
    }
  }
}
</script>
