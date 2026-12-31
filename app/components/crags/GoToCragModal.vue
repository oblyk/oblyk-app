<template>
  <v-dialog
    v-model="goToCragModal"
    width="400"
  >
    <template #activator="{ props }">
      <v-btn
        class="mb-3"
        color="primary"
        elevation="0"
        v-bind="props"
      >
        <v-icon start>
          {{ mdiDirectionsFork }}
        </v-icon>
        {{ $t('components.navigation.goTo') }}
      </v-btn>
    </template>

    <v-card>
      <v-card-title class="text-headline-small border-bottom mb-3 d-flex px-3 pt-2">
        <div>
          {{ $t('components.navigation.goTo') }}
        </div>
        <v-btn
          class="ml-auto"
          icon
          variant="text"
          @click="closeModal"
        >
          <v-icon>
            {{ mdiClose }}
          </v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="px-3">
        <!-- By cycle and train -->
        <p class="mb-1 font-weight-bold">
          <v-icon
            color="light-green-darken-1"
            start
          >
            {{ mdiLeaf }}
          </v-icon>
          {{ $t('components.navigation.softMobility') }}
        </p>
        <div
          v-if="loadingVeloGrimpeLink"
          class="mb-3 pa-2 text-center"
        >
          <v-progress-circular
            indeterminate
            :size="10"
            :width="2"
            class="mr-2"
          />
          {{ $t('components.navigation.loadSoftMobility') }} ...
        </div>
        <div
          v-if="!loadingVeloGrimpeLink && veloGrimpeLinks.length > 0"
        >
          <v-list-item class="border rounded">
            <template #prepend>
              <v-avatar>
                <v-img src="/images/logo-velo-grimpe.png" alt="logo-velo-grimpe" cover />
              </v-avatar>
            </template>
              <v-list-item-title>
                velogrimpe.fr
              </v-list-item-title>
              <v-list-item-subtitle
                class="text-wrap"
              >
                <span v-html="$t('components.navigation.goToWithTrainAndBike', { name: crag.name }, { escapeParameter: true })" />
              </v-list-item-subtitle>
            <template #append>
              <v-list-item-action>
                <v-btn
                  v-if="veloGrimpeLinks.length === 1"
                  icon
                  size="small"
                  elevation="0"
                  color="primary"
                  :href="veloGrimpeLinks[0].link"
                  target="_blank"
                >
                  <v-icon>
                    {{ mdiArrowRight }}
                  </v-icon>
                </v-btn>
                <v-menu v-else>
                  <template #activator="{ props }">
                    <v-btn
                      icon
                      variant="text"
                      v-bind="props"
                    >
                      <v-icon>
                        {{ mdiArrowRight }}
                      </v-icon>
                    </v-btn>
                  </template>
                  <v-list>
                    <v-list-item
                      v-for="(link, linkIndex) in veloGrimpeLinks"
                      :key="`link-index-${linkIndex}`"
                      :href="link.link"
                      target="_blank"
                    >
                      <v-list-item-title>
                        {{ link.name }}
                      </v-list-item-title>
                      <template #append>
                        <v-list-item-action>
                          <v-icon>
                            {{ mdiArrowRight }}
                          </v-icon>
                        </v-list-item-action>
                      </template>
                    </v-list-item>
                  </v-list>
                </v-menu>
              </v-list-item-action>
            </template>
          </v-list-item>
        </div>
        <p
          v-if="!loadingVeloGrimpeLink && veloGrimpeLinks.length === 0"
          class="text-center text-disabled mt-1"
        >
          {{ $t('components.navigation.noSoftMobility') }}
        </p>
      </v-card-text>

      <v-card-text class="border-top px-3 pt-4 pb-1">
        <!-- Choose your favorite navigation app -->
        <v-select
          v-model="navigationApp"
          variant="outlined"
          :items="availableNavigationApps"
          item-title="text"
          item-value="value"
          :label="$t('components.navigation.myNavigationApp')"
          hide-details
        >
          <template #item="{ item, props }">
            <v-list-item v-bind="props">
              <template #title>
                <div v-if="typeof item !== 'object'" v-text="item" />
                <template v-else>
                  <v-icon
                    :color="item.color"
                    start
                  >
                    {{ item.icon }}
                  </v-icon>
                  {{ item.text }}
                </template>
              </template>
            </v-list-item>
          </template>
          <template #selection="{ item }">
            <div>
              <v-icon
                start
                class="vertical-align-text-bottom"
                :color="item.color"
              >
                {{ item.icon }}
              </v-icon>
              {{ item.text }}
            </div>
          </template>
        </v-select>

        <!-- Park -->
        <p class="mb-1 mt-4 font-weight-bold">
          <v-icon start>
            {{ mdiAlphaPBox }}
          </v-icon>
          {{ $t('components.navigation.parkList', parks.length) }}
        </p>
        <div
          v-if="loadingPark"
          class="mb-3 pa-2 text-center"
        >
          <v-progress-circular
            indeterminate
            :size="10"
            :width="2"
            class="mr-2"
          />
          {{ $t('components.navigation.loadParks') }} ...
        </div>
        <div
          v-if="!loadingPark && parks.length > 0"
          class="mb-7"
        >
          <v-card
            v-for="(park, parkIndex) in parks"
            :key="`park-${parkIndex}`"
            class="border mb-2"
          >
            <div class="d-flex flex-no-wrap">
              <v-avatar
                class="rounded"
                size="85"
                tile
              >
                <v-img :src="imageVariant(park.attachments.static_map, { fit: 'scale-down', width: 200, height: 200 })" cover />
              </v-avatar>
              <div class="flex-grow-1">
                <div class="pl-2 d-flex flex-column justify-space-between full-height">
                  <div v-if="park.description">
                    {{ park.description }}
                  </div>
                  <div
                    v-else
                    class="text-center text-disabled pt-4"
                  >
                    {{ $t('components.navigation.noParkDescription') }}
                  </div>

                  <div class="text-right">
                    <v-btn
                      size="small"
                      elevation="0"
                      color="primary"
                      :href="mapLink(park.latitude, park.longitude)"
                    >
                      {{ $t('components.navigation.getTo') }}
                      <v-icon end>
                        {{ mdiArrowRight }}
                      </v-icon>
                    </v-btn>
                  </div>
                </div>
              </div>
            </div>
          </v-card>
        </div>

        <!-- No Parks -->
        <p
          v-if="!loadingPark && parks.length === 0"
          class="mb-7 text-center font-italic"
        >
          {{ $t('components.navigation.noParks') }}...
        </p>

        <!-- Crags -->
        <p class="mb-2 font-weight-bold">
          <v-icon start>
            {{ mdiTerrain }}
          </v-icon>
          {{ $t('components.navigation.cragBottom') }}
        </p>
        <v-card class="border mb-2">
          <div class="d-flex flex-no-wrap">
            <v-avatar
              class="rounded"
              size="85"
              tile
            >
              <v-img :src="imageVariant(crag.attachments.static_map, { fit: 'scale-down', width: 200, height: 200 })" cover />
            </v-avatar>
            <div class="flex-grow-1">
              <div class="pl-2 d-flex flex-column justify-space-between full-height">
                <div class="text-disabled pt-1">
                  {{ $t('components.navigation.cragBottomOf', { name: crag.name }) }}
                </div>
                <div class="text-right">
                  <v-btn
                    :href="mapLink(crag.latitude, crag.longitude)"
                    elevation="0"
                    color="primary"
                    size="small"
                  >
                    {{ $t('components.navigation.getTo') }}
                    <v-icon end>
                      {{ mdiArrowRight }}
                    </v-icon>
                  </v-btn>
                </div>
              </div>
            </div>
          </div>
        </v-card>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import {
  mdiAlphaPBox,
  mdiGoogleMaps,
  mdiWaze,
  mdiTerrain,
  mdiDirectionsFork,
  mdiArrowRight,
  mdiBike,
  mdiTrain,
  mdiLeaf,
  mdiClose,
  mdiCellphoneMarker
} from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GoToCragModal',
  mixins: [ImageVariantHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiAlphaPBox,
      mdiTerrain,
      mdiDirectionsFork,
      mdiArrowRight,
      mdiBike,
      mdiTrain,
      mdiLeaf,
      mdiClose
    }
  },

  data () {
    return {
      loadingPark: true,
      parks: [],
      goToCragModal: false,
      selectedPark: null,
      showCragNavigationOption: false,
      loadingVeloGrimpeLink: true,
      veloGrimpeLinks: [],
      navigationApp: 'default',
      availableNavigationApps: [
        { value: 'default', text: this.$t('components.navigation.defaultApp'), icon: mdiCellphoneMarker, color: null },
        { value: 'google_maps', text: 'Google Maps', icon: mdiGoogleMaps, color: '#ea4436' },
        { value: 'waze', text: 'Waze', icon: mdiWaze, color: '#31c7f8' }
      ]
    }
  },

  watch: {
    goToCragModal () {
      if (this.goToCragModal) {
        this.getParkings()
        this.getVeloGrimpeLink()
      }
    },

    navigationApp () {
      localStorage.setItem('navigationApp', this.navigationApp)
    }
  },

  mounted () {
    this.navigationApp = localStorage.getItem('navigationApp') || 'default'
  },

  methods: {
    getParkings () {
      this.parks = []
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/parks`)
        .then((resp) => {
          this.parks.push(...resp.data)
        })
        .finally(() => {
          this.loadingPark = false
        })
    },

    getVeloGrimpeLink () {
      this.loadingVeloGrimpeLink = true
      new OblykApi(this.$axios, this.$auth)
        .get('/velo_grimpes/oblyk_get_id', { crag_id: this.crag.id })
        .then((resp) => {
          this.veloGrimpeLinks = resp.data
        })
        .finally(() => {
          this.loadingVeloGrimpeLink = false
        })
    },

    mapLink (lat, lng) {
      if (this.navigationApp === 'default') {
        return `geo:${lat},${lng}`
      } else if (this.navigationApp === 'google_maps') {
        return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
      } else if (this.navigationApp === 'waze') {
        return `https://ul.waze.com/ul?ll=${lat}%2C${lng}&navigate=yes`
      }
    },

    closeModal () {
      this.goToCragModal = false
      this.selectedPark = null
      this.veloGrimpeLinks = []
      this.showCragNavigationOption = false
    }
  }
}
</script>
