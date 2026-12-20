<template>
  <div>
    <div class="mb-1 d-flex align-center">
      <div class="font-weight-medium mr-auto">
        <v-icon color="primary" start class="vertical-align-top">
          {{ mdiMapMarkerRadius }}
        </v-icon>
        {{ $t('components.indoor.nearbyClimbingGyms') }}
      </div>
      <v-btn
        size="small"
        icon
        variant="text"
        @click="openLocalizationPopup"
      >
        <v-icon
          size="small"
          color="primary"
        >
          {{ mdiCog }}
        </v-icon>
      </v-btn>
    </div>

    <v-sheet
      v-if="!localizationActivated"
      class="rounded text-center pa-2"
    >
      <p class="mb-1">
        Activer la localisation pour voir les salles proches
      </p>
      <v-btn
        color="primary"
        elevation="0"
        @click="openLocalizationPopup"
      >
        <v-icon start>
          {{ mdiMapMarkerCheck }}
        </v-icon>
        {{ $t('actions.activate') }}
      </v-btn>
    </v-sheet>
    <div v-else>
      <div
        v-if="firstLoading"
        class="d-flex overflow-x-auto"
      >
        <v-skeleton-loader
          v-for="index in 3"
          :key="`gym-skeleton-${index}`"
          type="image"
          class="mr-4"
          height="170"
          min-width="250"
        />
      </div>
      <gym-carousel
        v-else
        :gyms="gyms"
        :loading-more="loadingMoreData"
        :no-more-data="noMoreDataToLoad"
        :get-function="getNearbyGyms"
        go-to-spaces
      />
    </div>
  </div>
</template>
<script>
import { mdiMapMarkerCheck, mdiMapMarkerRadius, mdiCog } from '@mdi/js'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import GymCarousel from '~/components/gyms/GymCarousel'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'

export default {
  name: 'NearbyGymsCarousel',
  components: { GymCarousel },
  mixins: [LoadingMoreHelpers],

  setup () {
    return {
      mdiMapMarkerCheck,
      mdiMapMarkerRadius,
      mdiCog
    }
  },

  data () {
    return {
      firstLoading: true,
      gyms: []
    }
  },

  computed: {
    ...mapStores(useGeolocationStore),

    localizationActivated () {
      return this.geolocationStore.localizationActivated
    },

    IAmGeolocated () {
      return this.geolocationStore.IAmGeolocated
    }
  },

  watch: {
    IAmGeolocated () {
      this.getNearbyGyms()
    }
  },

  mounted () {
    if (this.localizationActivated && this.localizationActivated) {
      this.getNearbyGyms()
    }
  },

  methods: {
    getNearbyGyms () {
      this.loadingMoreData = true
      let latitude = null
      let longitude = null
      if (this.IAmGeolocated) {
        latitude = this.geolocationStore.latitude
        longitude = this.geolocationStore.longitude
      }
      new OblykApi(this.$axios, this.$auth)
        .get('/gyms', {
          ids: null,
          page: this.page,
          per_page: 5,
          latitude,
          longitude
        })
        .then((resp) => {
          for (const gym of resp.data) {
            this.gyms.push(gym)
          }
          this.successLoadingMore(resp, 5)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gym')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.firstLoading = false
          this.finallyMoreIsLoaded()
        })
    },

    openLocalizationPopup () {
      this.$bus.emit('ShowLocalizationPopup', true)
    }
  }
}
</script>
