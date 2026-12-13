<template>
  <div>
    <v-card
      :link="linkable"
      :class="bindClass"
      :to="!callback ? path : null"
      @click="callback ? callback(gym) : null"
    >
      <v-list-item lines="two">
        <template #prepend>
          <v-avatar
            v-if="gym.attachments.logo.attached"
            :size="small ? 45 : 70"
            class="rounded-sm"
          >
            <v-img :src="imageVariant(gym.attachments.logo, { fit: 'scale-down', width: 100, height: 100 })" cover />
          </v-avatar>
          <v-icon v-else>
            {{ oblykIndoor }}
          </v-icon>
        </template>
        <v-list-item-title class="font-weight-bold">
            <span class="vertical-align-middle">
              {{ gym.name }}
            </span>
        </v-list-item-title>
        <v-list-item-subtitle :class="small ? '--single-line' : ''">
          <v-chip
            v-if="gym.public_guide_book"
            class="vertical-align-text-top"
            size="x-small"
            pill
          >
            <v-icon
              size="x-small"
              class="mr-1"
            >
              {{ mdiSourceBranch }}
            </v-icon>
            TOPO
          </v-chip>
          {{ gym.country }}, {{ gym.city }}
          <client-only>
            <cite v-if="IAmGeolocated"> - {{ $t('common.is') }} {{ distance }} km</cite>
          </client-only>
        </v-list-item-subtitle>
        <template #append>
          <v-list-item-action v-if="subscribable">
            <subscribe-btn
              subscribe-type="Gym"
              :subscribe-id="gym.id"
              :large="false"
            />
          </v-list-item-action>
        </template>
      </v-list-item>
    </v-card>
  </div>
</template>

<script>
import { mdiSourceBranch } from '@mdi/js'
import { oblykIndoor } from '~/assets/oblyk-icons/index.js'
import { LocalizationHelpers } from '@/mixins/LocalizationHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import SubscribeBtn from '@/components/forms/SubscribeBtn'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'

export default {
  name: 'GymSmallCard',
  components: { SubscribeBtn },
  mixins: [LocalizationHelpers, ImageVariantHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    linkable: {
      type: Boolean,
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
    goToSpaces: {
      type: Boolean,
      default: false
    },
    callback: {
      type: Function,
      default: null
    },
    subscribable: {
      type: Boolean,
      default: true
    }
  },

  setup () {
    return {
      mdiSourceBranch,
      oblykIndoor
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
        this.gym.latitude,
        this.gym.longitude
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
    },

    path () {
      if (this.linkable) {
        if (this.goToSpaces) {
          return this.gym.app_paths.public_space
        } else {
          return this.gym.app_path
        }
      } else {
        return null
      }
    }
  }
}
</script>
