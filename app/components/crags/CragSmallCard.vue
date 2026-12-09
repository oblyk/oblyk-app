<template>
  <v-card
    :link="linkable"
    flat
    :class="bindClass"
    :to="linkable && !callback ? crag.app_path : null"
    @click="callback ? callback(crag) : null"
  >
    <v-list-item
      :lines="small ? 'two' : 'three'"
    >
      <template #prepend>
        <v-avatar :size="small ? 45 : 70" :class="small ? 'mt-1 mb-1' : ''">
          <v-avatar
            :size="small ? 45 : 70"
            tile
          >
            <v-img
              v-if="crag.attachments.cover.attached"
              :src="imageVariant(crag.attachments.cover, { fit: 'crop', height: 100, width: 100 })"
              cover
            />
            <v-icon
              v-else
              class="px-1 mt-n1"
            >
              {{ mdiTerrain }}
            </v-icon>
          </v-avatar>
        </v-avatar>
      </template>
      <div :class="small ? 'pt-1 pb-0' : ''">
        <v-list-item-title class="font-weight-bold">
          <span class="vertical-align-middle">
            {{ crag.name }}
          </span>
        </v-list-item-title>
        <v-list-item-subtitle :class="small ? 'mb-2' : 'mt-n3 mb-4'">
          {{ crag.country }}, {{ crag.city }}
          <client-only>
            <cite v-if="IAmGeolocated"> - {{ $t('common.is') }} {{ distance }} km</cite>
          </client-only>
        </v-list-item-subtitle>
      </div>
      <template #append>
        <v-list-item-action v-if="subscribable">
          <subscribe-btn subscribe-type="Crag" :subscribe-id="crag.id" :large="false" />
        </v-list-item-action>
      </template>
    </v-list-item>
  </v-card>
</template>

<script>
import { mdiTerrain } from '@mdi/js'
import SubscribeBtn from '@/components/forms/SubscribeBtn'
import { LocalizationHelpers } from '@/mixins/LocalizationHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'

export default {
  name: 'CragSmallCard',
  components: { SubscribeBtn },
  mixins: [LocalizationHelpers, ImageVariantHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    },
    linkable: {
      type: Boolean,
      required: false,
      default: true
    },
    small: {
      type: Boolean,
      default: false
    },
    bordered: {
      type: Boolean,
      default: false
    },
    subscribable: {
      type: Boolean,
      default: true
    },
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiTerrain
    }
  },

  computed: {
    ...mapStores(useGeolocationStore),

    IAmGeolocated () {
      return this.geolocationStore.IAmGeolocated
    },

    distance () {
      if (!this.IAmGeolocated) { return false }

      return this.geoDistance(
        this.geolocationStore.latitude,
        this.geolocationStore.longitude,
        this.crag.latitude,
        this.crag.longitude
      )
    },

    bindClass () {
      const classList = []
      if (this.bordered) {
        classList.push('border')
      }
      if (this.linkable) {
        classList.push('hoverable-card')
      }
      return classList.join(' ')
    }
  }
}
</script>
