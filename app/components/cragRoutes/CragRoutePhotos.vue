<template>
  <div>
    <p class="mb-4">
      <v-icon start>
        {{ mdiImage }}
      </v-icon>
      {{ $t('components.gallery.title') }}
    </p>

    <client-only>
      <photo-gallery
        environnement-type="cragRoute"
        :environnement-object="cragRoute"
        gallery-type="CragRoute"
        :gallery-id="cragRoute.id"
        :lg-col="lgCol || undefined"
      />
      <client-only>
        <p class="text-right mb-4">
          <v-btn
            v-if="$auth.loggedIn"
            :to="`/photos/CragRoute/${cragRoute.id}/new?redirect_to=${$route.fullPath}`"
            variant="outlined"
            color="primary"
          >
            <v-icon size="small" start>
              {{ mdiImagePlus }}
            </v-icon>
            {{ $t('actions.addPicture') }}
          </v-btn>
        </p>
      </client-only>
    </client-only>
  </div>
</template>

<script>
import { mdiImage, mdiImagePlus } from '@mdi/js'
import PhotoGallery from '@/components/photos/PhotoGallery'

export default {
  name: 'CragRoutePhotos',
  components: { PhotoGallery },
  props: {
    cragRoute: {
      type: Object,
      required: true
    },
    lgCol: {
      type: String,
      default: null
    }
  },

  setup () {
    return {
      mdiImage,
      mdiImagePlus
    }
  }
}
</script>
