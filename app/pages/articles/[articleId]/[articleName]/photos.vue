<template>
  <div>
    <spinner v-if="loadingArticlePhotos" />
    <v-container v-else>
      <div class="mb-5">
        <v-btn
          :to="`/photos/Article/${articleId}/new?redirect_to=${$route.fullPath}`"
          variant="text"
          color="primary"
        >
          <v-icon start>
            {{ mdiImagePlus }}
          </v-icon>
          {{ $t('actions.addPicture') }}
        </v-btn>
      </div>
      <v-row
        v-for="(photo, index) in photos"
        :key="`article-photo-${index}`"
      >
        <v-col cols="3">
          <v-img :src="imageVariant(photo.attachments.picture, { fit: 'scale-down', height: 100, width: 100 })" cover />
        </v-col>
        <v-col cols="9">
          <div class="text-truncate">
            {{ photo.description }}
          </div>
          <div class="mt-2">
            <v-text-field
              variant="outlined"
              hide-details
              :model-value="imgBalise(photo)"
            />
          </div>
          <div class="text-right mt-2">
            <v-btn
              :to="`/photos/${photo.illustrable.type}/${photo.illustrable.id}/${photo.id}/edit?redirect_to=${$route.fullPath}`"
              variant="flat"
            >
              {{ $t('actions.edit') }}
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { mdiImagePlus, mdiPencil } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import Spinner from '@/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  components: { Spinner },
  mixins: [ImageVariantHelpers],

  setup () {
    return {
      mdiImagePlus,
      mdiPencil
    }
  },

  data () {
    return {
      photos: [],
      loadingArticlePhotos: true,
      articleId: this.$route.params.articleId
    }
  },

  head () {
    return {
      title: "Photos de l'article"
    }
  },

  mounted () {
    this.getArticlePhotos()
  },

  methods: {
    getArticlePhotos () {
      this.loadingArticlePhotos = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/articles/${this.articleId}/photos`)
        .then((resp) => {
          for (const photo of resp.data) {
            this.photos.push(photo)
          }
        })
        .finally(() => {
          this.loadingArticlePhotos = false
        })
    },

    imgBalise (photo) {
      return `<img src="${this.imageVariant(photo.attachments.picture, { fit: 'scale-down', height: 1920, width: 1920 })}" alt="${photo.description}" loading="lazy">`
    }
  }
}
</script>
