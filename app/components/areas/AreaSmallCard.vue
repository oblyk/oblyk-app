<template>
  <div>
    <v-card
      link
      flat
      :to="linkable ? area.app_path : null"
    >
      <v-list-item lines="three">
        <template v-if="area.photo" #prepend>
          <v-avatar size="70">
            <v-avatar
              color="grey"
              size="70"
              tile
            >
              <v-img :src="imageVariant(area.photo.attachments.picture, { fit: 'crop', width: 100, height: 100 })" cover />
            </v-avatar>
          </v-avatar>
        </template>
          <v-list-item-title class="font-weight-bold">
            <span class="vertical-align-middle">
              {{ area.name }}
            </span>
          </v-list-item-title>
          <v-list-item-subtitle class="mt-n3 mb-4">
            <v-alert
              density="compact"
              variant="tonal"
              class="d-inline-block mr-1 mb-0 pl-2 pr-2 pt-0 pb-0"
            >
              {{ $t('components.area.type') }}
            </v-alert>
          </v-list-item-subtitle>
      </v-list-item>
    </v-card>
  </div>
</template>

<script>
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'AreaSmallCard',
  mixins: [ImageVariantHelpers],
  props: {
    area: {
      type: Object,
      required: true
    },
    linkable: {
      type: Boolean,
      required: false,
      default: true
    }
  }
}
</script>
