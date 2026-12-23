<template>
  <div class="pb-5 photo-description">
    <!-- Description -->
    <v-card-text v-if="photo.description">
      <markdown-text :text="photo.description" />
    </v-card-text>

    <!-- Crag, Sector, Route, etc. -->
    <v-card-title class="text-body-small pb-0">
      <nuxt-link
        :title="illustrableObject.name"
        :to="illustrableObject.app_path"
        class="discrete-link text-truncate"
      >
        <v-icon start size="small">
          {{ mdiTerrain }}
        </v-icon>
        {{ illustrableObject.name }}
      </nuxt-link>
    </v-card-title>

    <!-- Copyright -->
    <v-card-title
      v-if="photo.source"
      class="text-body-small text-truncate pb-0 pt-2"
    >
      <v-icon start size="small">
        {{ mdiLink }}
      </v-icon>
      {{ photo.source }}
    </v-card-title>

    <!-- Copyright -->
    <v-card-title class="text-body-small pb-0 pt-2">
      <v-icon start size="small">
        {{ mdiCopyright }}
      </v-icon>
      {{ photo.copy }}
    </v-card-title>

    <!-- Model and exif -->
    <v-card-title
      v-if="photo.exif_model || photo.exif_make"
      class="text-body-small pb-0 pt-2"
    >
      <v-icon start size="small">
        {{ mdiCamera }}
      </v-icon>
      {{ photo.exif_model }} {{ photo.exif_make }}
    </v-card-title>

    <!-- Model and exif -->
    <v-card-title
      v-if="photo.creator.uuid"
      class="text-body-small pb-0 pt-2"
    >
      <v-icon start size="small">
        {{ mdiAccount }}
      </v-icon>
      <nuxt-link
        :to="photo.creator.app_path"
        aria-haspopup="dialog"
        @click.capture="previewLinkClick($event, 'user', photo.creator.uuid)"
      >
        {{ photo.creator.full_name }}
      </nuxt-link>
    </v-card-title>
  </div>
</template>

<script>
import { mdiTerrain, mdiLink, mdiCopyright, mdiCamera, mdiAccount } from '@mdi/js'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

const MarkdownText = defineAsyncComponent(() => import('@/components/ui/MarkdownText'))

export default {
  name: 'PhotoDescription',
  components: { MarkdownText },
  mixins: [PreviewDialogHelpers],
  props: {
    photo: {
      type: Object,
      required: true
    },
    illustrableObject: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiTerrain,
      mdiLink,
      mdiCopyright,
      mdiCamera,
      mdiAccount
    }
  }
}
</script>

<style lang="scss" >
.photo-description {
  width: 250px;
}
</style>
