<template>
  <div class="full-height overflow-hidden">
    <div
      ref="panzoomTarget"
      :style="photo.description ? 'height: calc(100% - 35px)' : 'height: 100%'"
    >
      <v-img
        :key="photo.attachments.picture.variant_path"
        :src="imageVariant(photo.attachments.picture, { fit: 'scale-down', height: 1920, width: 1920 })"
        :lazy-src="imageVariant(photo.attachments.picture, { fit: 'scale-down', height: 400, width: 400 })"
        width="100%"
        height="100%"
      >
        <template #placeholder>
          <v-row
            class="fill-height align-center justify-center"
          >
            <v-progress-circular
              indeterminate
              color="grey-lighten-5"
            />
          </v-row>
        </template>
      </v-img>
    </div>
    <div
      v-if="photo.description"
      class="text-center pa-1"
    >
      {{ photo.description }}
    </div>
  </div>
</template>

<script>
import panzoom from 'panzoom'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'PhotoViewerVImg',
  mixins: [ImageVariantHelpers],

  props: {
    photo: {
      type: Object,
      required: true
    }
  },

  watch: {
    photo () {
      if (this.panzoom && this.photo) {
        this.panzoom.zoomAbs(0, 0, 1)
        this.panzoom.moveTo(0, 0)
      }
    }
  },

  created () {
    // Kept out of data(): the panzoom instance must stay non-reactive
    this.panzoom = null
  },

  mounted () {
    this.panzoom = panzoom(this.$refs.panzoomTarget, {
      minZoom: 1
    })
    this.panzoom.on('transform', this.recenterImage)
  },

  beforeUnmount () {
    // dispose() does not stop running zoom animations, which can still emit 'transform' afterwards
    this.panzoom?.off('transform', this.recenterImage)
    this.panzoom?.dispose()
    this.panzoom = null
  },

  methods: {
    recenterImage () {
      if (!this.panzoom) { return }

      const transform = { ...this.panzoom.getTransform() }
      if (transform.scale === 1) {
        this.panzoom.moveTo(0, 0)
      }
    }
  }
}
</script>
