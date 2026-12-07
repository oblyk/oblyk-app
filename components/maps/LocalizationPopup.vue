<template>
  <v-dialog
    v-model="showModal"
    max-width="600"
  >
    <v-card>
      <v-card-title class="text-h5">
        <v-icon
          v-if="!localizationActivated"
          class="mr-2"
        >
          {{ mdiMapMarkerOff }}
        </v-icon>
        <v-icon
          v-if="localizationActivated"
          class="mr-2"
          color="primary"
        >
          {{ mdiMapMarker }}
        </v-icon>
        {{ $t('components.localization.title') }}
      </v-card-title>
      <v-card-text>
        <p class="mb-2">
          {{ $t('components.localization.explain') }}
        </p>

        <v-switch
          v-model="activatedLocalization"
          :label="activatedLocalization ? $t('components.localization.activated') : $t('components.localization.deactivated')"
          hide-details
          class="mt-0"
          @change="changeLocalizationStatus"
        />

        <div v-if="IAmGeolocated">
          <client-only>
            <div
              v-if="showMap"
              class="my-location-map mt-4"
            >
              <leaflet-map
                v-if="isMounted"
                class="my-location-map"
                :latitude-force="latitude"
                :longitude-force="longitude"
                :zoom-force="16"
                :clustered="false"
                :track-location="false"
                map-style="outdoor"
              />
            </div>
          </client-only>
        </div>

        <div v-if="!IAmGeolocated && localizationActivated">
          <p class="text--disabled text-center mt-4 mb-5">
            {{ $t('components.localization.waitingLocalization') }}
          </p>
        </div>

        <v-alert
          class="mt-3 mb-0"
          dense
          text
          type="success"
          :icon="mdiLock"
        >
          {{ $t('components.localization.private') }}
        </v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn
          text
          color="primary"
          @click="showModal = false"
        >
          {{ $t('actions.close') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiMapMarkerOff, mdiMapMarker, mdiLock } from '@mdi/js'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'
const LeafletMap = defineAsyncComponent(() => import('~/components/maps/LeafletMap'))

export default {
  name: 'LocalizationPopup',
  components: { LeafletMap },

  data () {
    return {
      isMounted: false,
      showModal: false,
      showMap: false,
      activatedLocalization: false,

      mdiMapMarkerOff,
      mdiMapMarker,
      mdiLock
    }
  },

  computed: {
    ...mapStores(useGeolocationStore),

    IAmGeolocated () {
      return this.geolocationStore.IAmGeolocated
    },

    localizationActivated () {
      return this.geolocationStore.status === 'activate'
    },

    latitude () {
      return this.geolocationStore.latitude
    },

    longitude () {
      return this.geolocationStore.longitude
    }
  },

  watch: {
    showModal () {
      if (this.showModal === true) {
        setTimeout(() => {
          this.showMap = true
        }, 500)
      } else {
        this.showMap = false
      }
    }
  },

  mounted () {
    this.isMounted = true
    this.activatedLocalization = this.geolocationStore.status === 'activate'
    this.$bus.on('ShowLocalizationPopup', (show) => { this.showModal = show })
  },

  beforeUnmount () {
    this.$bus.off('ShowLocalizationPopup')
  },

  methods: {
    changeLocalizationStatus () {
      if (this.activatedLocalization) {
        this.geolocationStore.activateLocation()
      } else {
        this.geolocationStore.deactivateLocation()
      }
    }
  }
}
</script>

<style lang="scss">
.my-location-map {
  height: calc(100vh - 425px);
  max-height: 400px;
  .leaflet-container {
    border-radius: 8px;
  }
}
</style>
