<template>
  <div>
    <div>
      <client-only>
        <v-btn
          v-if="$auth.loggedIn"
          :to="`/photos/CragSector/${cragSector.id}/new?redirect_to=${$route.fullPath}`"
          variant="text"
          color="primary"
        >
          <v-icon start>
            {{ mdiImagePlus }}
          </v-icon>
          {{ $t('actions.addPicture') }}
        </v-btn>
      </client-only>
      <photo-gallery
        environnement-type="cragSector"
        :environnement-object="cragSector"
        gallery-type="CragSector"
        :gallery-id="cragSector.id"
        lg-col="3"
      />
    </div>

    <spinner v-if="loadingVideos" :full-height="false" />
    <div v-if="!loadingVideos">
      <v-row>
        <v-col
          v-for="video in videos"
          :key="`video-${video.id}`"
          cols="12"
          md="6"
          lg="3"
        >
          <video-card
            :video="video"
            :get-videos="getVideos"
          />
        </v-col>
      </v-row>
      <p
        v-if="videos.length === 0"
        class="text-center text-disabled mt-5 mb-5"
      >
        {{ $t('components.video.noVideo') }}
      </p>
    </div>
  </div>
</template>

<script>
import { mdiImagePlus } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '~/components/layouts/Spiner'
import PhotoGallery from '~/components/photos/PhotoGallery'
import VideoCard from '~/components/videos/VideoCard'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  name: 'CragSectorPhotosView',
  components: { VideoCard, PhotoGallery, Spinner },
  props: {
    cragSector: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiImagePlus
    }
  },

  data () {
    return {
      loadingVideos: true,
      videos: []
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Les photos de {name}, secteur d'escalade de {crag}",
        metaDescription: "Les photos de  {name}, secteur d'escalade {crag} situé à {city} en {region}."
      },
      en: {
        metaTitle: 'Pictures of {name}, climbing sector of {crag}',
        metaDescription: 'Pictures of {name}, climbing sector of {crag} located at {city} in {region}'
      }
    }
  },

  head () {
    return {
      title: this.cragSectorMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.cragSectorMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.cragSectorMetaTitle
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.cragSectorMetaDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: this.cragSectorMetaUrl
        }
      ]
    }
  },

  computed: {
    cragSectorMetaTitle () {
      if (this.cragSector) {
        return this.$t('metaTitle', {
          name: this.cragSector.name,
          crag: this.cragSector.crag.name
        })
      }
      return ''
    },
    cragSectorMetaDescription () {
      if (this.cragSector) {
        return this.$t('metaDescription', {
          name: this.cragSector.name,
          crag: this.cragSector.crag.name,
          region: this.cragSector.crag.region,
          city: this.cragSector.crag.city
        })
      }
      return ''
    },
    cragSectorMetaUrl () {
      if (this.cragSector) {
        return `${AppEnv.appUrl}${this.cragSector.app_path}/photos`
      }
      return ''
    }
  },

  mounted () {
    this.getVideos()
  },

  methods: {
    getVideos () {
      this.loadingVideos = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crag_sectors/${this.cragSector.id}/videos`)
        .then((resp) => {
          this.videos = resp.data
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'video')
        })
        .finally(() => {
          this.loadingVideos = false
        })
    }
  }
}
</script>
