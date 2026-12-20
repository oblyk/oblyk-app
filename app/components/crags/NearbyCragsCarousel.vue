<template>
  <div>
    <div class="mb-1 d-flex align-center">
      <div class="font-weight-medium mr-auto">
        <v-icon color="primary" start class="vertical-align-top">
          {{ mdiMapMarkerRadius }}
        </v-icon>
        {{ $t('components.outdoor.nearbyCrags') }}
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
        Activer la localisation pour voir les falaises proches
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
          :key="`crag-skeleton-${index}`"
          type="image"
          class="mr-4"
          height="170"
          min-width="250"
        />
      </div>
      <crag-carousel
        v-else
        :crags="crags"
        :loading-more="loadingMoreData"
        :no-more-data="noMoreDataToLoad"
        :get-function="getNearbyCrags"
      />
    </div>
  </div>
</template>
<script>
import { mdiMapMarkerCheck, mdiMapMarkerRadius, mdiCog } from '@mdi/js'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import CragCarousel from '~/components/crags/CragCarousel.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'

export default {
  name: 'NearbyCragsCarousel',
  components: { CragCarousel },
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
      crags: []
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
      this.getNearbyCrags()
    }
  },

  mounted () {
    if (this.localizationActivated && this.localizationActivated) {
      this.getNearbyCrags()
    }
  },

  methods: {
    getNearbyCrags () {
      this.loadingMoreData = true
      let latitude = null
      let longitude = null
      if (this.IAmGeolocated) {
        latitude = this.geolocationStore.latitude
        longitude = this.geolocationStore.longitude
      }
      new OblykApi(this.$axios, this.$auth)
        .get('/public/crags', {
          ids: null,
          page: this.page,
          per_page: 5,
          latitude,
          longitude
        })
        .then((resp) => {
          for (const crag of resp.data) {
            this.crags.push(crag)
          }
          this.successLoadingMore(resp, 5)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'crag')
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
