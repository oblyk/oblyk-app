<template>
  <div class="crag-edit-map-area">
    <v-card
      :loading="loadingGeoJson"
      class="crag-edit-map-card"
    >
      <v-list-item>
        <template #prepend>
          <div class="mr-3">
            <v-btn
              :to="crag.app_path"
              exact
              icon
              variant="text"
            >
              <v-icon>
                {{ mdiArrowLeft }}
              </v-icon>
            </v-btn>
          </div>
        </template>
          <v-list-item-title>
            {{ crag.name }}
          </v-list-item-title>
          <v-list-item-subtitle>
            {{ $t('actions.editMapElements') }}
          </v-list-item-subtitle>
      </v-list-item>

      <!-- Helpers and Forms -->
      <div
        v-if="showHelpersAndForms"
        class="px-4"
      >
        <div v-if="!startEdit">
          <v-alert
            :density="$vuetify.display.mobile ? 'compact' : undefined"
            closable
            color="blue"
            variant="tonal"
          >
            <div v-html="$t('components.crag.explainMapEditor')" />
          </v-alert>
          <div class="text-right">
            <v-menu>
              <template #activator="{ props }">
                <v-btn
                  variant="outlined"
                  color="primary"
                  v-bind="props"
                >
                  <v-icon start>
                    {{ mdiMapMarkerPlus }}
                  </v-icon>
                  {{ $t('actions.add') }}
                </v-btn>
              </template>
              <v-list>
                <v-list-item @click="startAddMarker('Park')">
                  <template #prepend>
                    <v-icon>
                      {{ mdiParking }}
                    </v-icon>
                  </template>
                    {{ $t('actions.addPark') }}
                </v-list-item>
                <v-list-item @click="startAddPolyline('Approach')">
                  <template #prepend>
                    <v-icon>
                      {{ mdiWalk }}
                    </v-icon>
                  </template>
                    {{ $t('actions.addApproach') }}
                </v-list-item>
                <v-list-item @click="startAddPolyline('RockBar')">
                  <template #prepend>
                    <v-icon>
                      {{ mdiVectorPolyline }}
                    </v-icon>
                  </template>
                    {{ $t('actions.addRockBar') }}
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
        </div>

        <!-- CRAG -->
        <v-card
          v-if="startEdit && editType === 'Crag'"
          class="border pa-2"
        >
          <v-card-title
            class="py-2"
          >
            {{ $t('components.crag.globalLocation') }}
            <v-spacer />
            <v-btn
              icon
              variant="text"
              @click="reloadData(false)"
            >
              <v-icon>
                {{ mdiClose }}
              </v-icon>
            </v-btn>
          </v-card-title>
          <v-alert
            :density="$vuetify.display.mobile ? 'compact' : undefined"
            color="blue"
            class="mb-0"
            variant="tonal"
          >
            <div v-html="$t('components.crag.explainGlobalLocation')" />
          </v-alert>
          <div
            v-if="editableMarkerLocated"
            class="text-right mt-2"
          >
            <v-btn
              :loading="updateCrag"
              elevation="0"
              color="primary"
              @click="editCragLocation"
            >
              {{ $t('actions.edit') }}
            </v-btn>
          </div>
        </v-card>

        <!-- PARK -->
        <v-card
          v-if="startEdit && editType === 'Park'"
          class="border"
          :loading="parkLoading"
        >
          <v-card-title
            class="py-2"
          >
            {{ $t('models.park.title') }}
            <v-spacer />
            <v-btn
              icon
              variant="text"
              @click="reloadData(false)"
            >
              <v-icon>
                {{ mdiClose }}
              </v-icon>
            </v-btn>
          </v-card-title>
          <div class="mx-2">
            <v-alert
              :density="$vuetify.display.mobile ? 'compact' : undefined"
              color="blue"
              class="mb-2"
              variant="tonal"
            >
              <div v-html="$t('components.crag.explainPark')" />
            </v-alert>
            <div
              v-if="editableMarkerLocated && !parkLoading"
              class="mt-4 mb-2"
            >
              <park-form
                :submit-methode="submitMethod"
                :crag="crag"
                :map="false"
                :back-btn="false"
                :callback="reloadData"
                :park="parkData"
              />
            </div>
          </div>
        </v-card>

        <!-- APPROACH -->
        <v-card
          v-if="startEdit && editType === 'Approach'"
          class="border"
          :loading="approachLoading"
        >
          <v-card-title class="py-2">
            {{ $t('models.approach.title') }}
            <v-spacer />
            <v-btn
              icon
              variant="text"
              @click="reloadData(false)"
            >
              <v-icon>
                {{ mdiClose }}
              </v-icon>
            </v-btn>
          </v-card-title>
          <div class="mx-2">
            <v-alert
              :density="$vuetify.display.mobile ? 'compact' : undefined"
              color="blue"
              class="mb-2"
              variant="tonal"
            >
              <div v-html="$t('components.crag.explainApproach')" />
            </v-alert>
            <div
              v-if="editablePolylineLocated && !approachLoading"
              class="mt-4 mb-2"
            >
              <approach-from
                :submit-methode="submitMethod"
                :crag="crag"
                :map="false"
                :back-btn="false"
                :callback="reloadData"
                :approach="approachData"
              />
            </div>
          </div>
        </v-card>

        <!-- ROCK BAR -->
        <v-card
          v-if="startEdit && editType === 'RockBar'"
          class="border"
          :loading="rockBarLoading"
        >
          <v-card-title class="py-2">
            {{ $t('models.rockBar.title') }}
            <v-spacer />
            <v-btn
              icon
              variant="text"
              @click="reloadData(false)"
            >
              <v-icon>
                {{ mdiClose }}
              </v-icon>
            </v-btn>
          </v-card-title>
          <div class="mx-2">
            <v-alert
              :density="$vuetify.display.mobile ? 'compact' : undefined"
              color="blue"
              class="mb-2"
              variant="tonal"
            >
              <div v-html="$t('components.crag.explainRockBar')" />
            </v-alert>
            <div
              v-if="editablePolylineLocated && !rockBarLoading"
              class="mt-4 mb-2"
            >
              <v-row class="mb-1" no-gutters>
                <v-col cols="5" class="text-center">
                  <div class="pt-1">
                    <v-img src="/images/rock-bar-orientation-helper.png" height="15px" width="100%" />
                  </div>
                  <small class="text-disabled">
                    {{ $t('components.crag.cragFoot') }}
                  </small>
                </v-col>
                <v-col cols="7" class="text-right">
                  <v-btn
                    variant="outlined"
                    @click="reversePolyline"
                  >
                    <v-icon start size="25">
                      {{ oblykReverseRockBar }}
                    </v-icon>
                    {{ $t('actions.reverse') }}
                  </v-btn>
                </v-col>
              </v-row>
              <rock-bar-from
                :submit-methode="submitMethod"
                :crag="crag"
                :back-btn="false"
                :callback="reloadData"
                :rock-bar="rockBarData"
              />
            </div>
          </div>
        </v-card>
      </div>
      <div
        class="text-center py-1 collapse-card"
        @click="showHelpersAndForms = !showHelpersAndForms"
      >
        <v-icon :class="showHelpersAndForms ? '' : '--animate-arrow'">
          {{ showHelpersAndForms ? mdiChevronUp : mdiChevronDown }}
        </v-icon>
      </div>
    </v-card>

    <!-- Editable map -->
    <div
      ref="mapContainer"
      style="height: 100%; width: 100%"
    />
    <!-- Contrôle déplacé dans la carte au mounted (voir addVueControl) -->
    <div class="d-none">
      <leaflet-layer-selector
        ref="leafletLayerSelector"
        v-model="layerIndex"
        :layers="layers"
        map-style="outdoor"
      />
    </div>
  </div>
</template>

<script>
import {
  mdiMapMarkerPlus,
  mdiParking,
  mdiWalk,
  mdiVectorPolyline,
  mdiArrowRight,
  mdiClose,
  mdiArrowLeft,
  mdiChevronUp,
  mdiChevronDown
} from '@mdi/js'
import L from 'leaflet'
import 'leaflet-textpath/leaflet.textpath'
import 'leaflet/dist/leaflet.css'
import 'leaflet-editable'
import { oblykReverseRockBar } from '~/assets/oblyk-icons'
import { MapMarkerHelpers } from '~/mixins/MapMarkerHelpers'
import { MapPopupHelpers } from '~/mixins/MapPopupHelpers'
import { MapDrawingHelpers } from '~/mixins/MapDrawingHelpers'
import LeafletLayerSelector from '~/components/maps/leafletControls/LeafletLayerSelector'
import ParkForm from '~/components/parks/forms/ParkForm'
import ApproachFrom from '~/components/approaches/forms/ApproachForm'
import RockBarFrom from '~/components/rockBars/forms/RockBarForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { BASE_LAYERS, switchTileLayer, addVueControl, destroyMap } from '~/services/leaflet/LeafletHelpers'

export default {
  name: 'CragMapEditForm',
  components: {
    RockBarFrom,
    ApproachFrom,
    ParkForm,
    LeafletLayerSelector
  },
  mixins: [MapMarkerHelpers, MapPopupHelpers, MapDrawingHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiMapMarkerPlus,
      mdiParking,
      mdiWalk,
      mdiVectorPolyline,
      mdiArrowRight,
      mdiClose,
      mdiArrowLeft,
      mdiChevronUp,
      mdiChevronDown,
      oblykReverseRockBar
    }
  },

  data () {
    return {
      showHelpersAndForms: true,
      loadingGeoJson: true,
      geoJsons: [],
      savedGeoJsons: [],
      layerIndex: 0,
      editablePolyline: null,
      editablePolylineLocated: false,
      editableMarkerLocated: false,
      newLatLng: null,
      newPolyline: null,
      startEdit: false,
      editType: null,
      submitMethod: null,
      currentEditableObject: null,
      layers: [
        { title: 'reliefMapbox', ...BASE_LAYERS.reliefMapbox },
        { title: 'satellite', ...BASE_LAYERS.satellite },
        { title: 'detailedRelief', ...BASE_LAYERS.detailedRelief }
      ],

      updateCrag: false,

      parkLoading: true,
      parkDataRecovered: null,

      approachLoading: true,
      approachDataRecovered: null,

      rockBarLoading: true,
      rockBarDataRecovered: null
    }
  },

  computed: {
    center () {
      return [this.crag.latitude, this.crag.longitude]
    },

    parkData () {
      return {
        id: this.parkDataRecovered?.id,
        description: this.parkDataRecovered?.description,
        latitude: this.newLatLng?.lat,
        longitude: this.newLatLng?.lng
      }
    },

    approachData () {
      return {
        id: this.approachDataRecovered?.id,
        description: this.approachDataRecovered?.description,
        approach_type: this.approachDataRecovered?.approach_type,
        polyline: this.newPolyline
      }
    },

    rockBarData () {
      return {
        id: this.rockBarDataRecovered?.id,
        description: this.rockBarDataRecovered?.description,
        crag_sector_id: this.rockBarDataRecovered?.crag_sector_id,
        polyline: this.newPolyline
      }
    }
  },

  watch: {
    // Mêmes règles que vue2-leaflet : on ne recentre que si le centre demandé change
    center (newCenter) {
      if (!this.map) { return }
      const center = L.latLng(newCenter)
      if (!center.equals(this.lastSetCenter)) {
        this.lastSetCenter = center
        this.map.panTo(center)
      }
    },

    layerIndex () {
      this.setTileLayer()
    },

    geoJsons: {
      handler () {
        this.setGeoJsons()
      },
      deep: true
    }
  },

  created () {
    // Objets Leaflet volontairement hors de data() : ils doivent rester non réactifs
    this.map = null
    this.editableMarker = null
    this.editableIcon = L.icon({
      iconUrl: '/markers/new-marker.png',
      iconSize: [23, 30],
      iconAnchor: [11.5, 30],
      popupAnchor: [0, 0]
    })
  },

  mounted () {
    this.initMap()
    this.getCragGeoJson()
  },

  beforeUnmount () {
    destroyMap(this.map)
    this.map = null
    this.tileLayer = null
    this.geoJsonLayer = null
    this.editableMarker = null
  },

  methods: {
    initMap () {
      this.lastSetCenter = L.latLng(this.center)
      this.map = L.map(this.$refs.mapContainer, {
        center: this.lastSetCenter,
        zoom: 16,
        zoomControl: false,
        editable: true
      })
      L.control.zoom({ position: 'topright' }).addTo(this.map)
      addVueControl(this.map, this.$refs.leafletLayerSelector.$el, 'topright')
      this.setTileLayer()
      this.geoJsonLayer = L.geoJSON(null, {
        onEachFeature: this.onEachFeatureFunction(),
        pointToLayer: this.pointToLayerFunction()
      }).addTo(this.map)
      this.setGeoJsons()
    },

    setTileLayer () {
      if (!this.map) { return }
      this.tileLayer = switchTileLayer(this.map, this.tileLayer, this.layers[this.layerIndex], { maxZoom: 20 })
    },

    setGeoJsons () {
      if (!this.geoJsonLayer) { return }
      this.geoJsonLayer.clearLayers()
      if (this.geoJsons) {
        this.geoJsonLayer.addData(this.geoJsons)
      }
    },

    getCragGeoJson () {
      this.loadingGeoJson = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/geo_json_around`, {
          minimalistic: true
        })
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
        })
        .finally(() => {
          this.loadingGeoJson = false
        })
    },

    pointToLayerFunction () {
      return (feature, latLng) => {
        let opacity = 1
        let interactive = true
        if (feature.properties.type === 'Crag' && feature.properties.id !== this.crag.id) {
          opacity = 0.5
          interactive = false
        }
        return L.marker(latLng, {
          icon: L.icon(this.markers[feature.properties.icon]),
          opacity,
          interactive
        })
      }
    },

    onEachFeatureFunction () {
      return (feature, layer) => {
        if (feature.properties.type === 'Park' || feature.properties.type === 'Crag') {
          layer.on('click', () => { this.startEditMarker(layer, feature) })
        }
        if (feature.properties.type === 'Approach' || feature.properties.type === 'RockBar') {
          layer.on('click', () => { this.startEditPolyline(layer, feature) })
        }
        if (feature.properties.type === 'RockBar') {
          layer.options.color = '#616161'
          layer.options.weight = 7
          layer.setText('• ', { offset: 12, repeat: true, attributes: { fill: '#616161' }, below: true })
        }
        if (feature.properties.type === 'Approach') {
          layer.options.color = '#795548'
          layer.options.dashArray = [10, 10]
          layer.options.weight = 6
        }
      }
    },

    saveGeoJson () {
      this.savedGeoJsons = JSON.parse(JSON.stringify(this.geoJsons))
    },

    autoCollapse () {
      if (this.$vuetify.display.mobile) {
        this.showHelpersAndForms = false
      }
    },

    reloadData (getGeoJson = true) {
      this.map.editTools.commitDrawing()
      this.map.editTools.stopDrawing()
      if (this.editableMarker !== null) {
        this.editableMarker.disableEdit()
        this.editableMarker.remove()
      }
      this.editablePolyline = null
      this.editablePolylineLocated = false
      this.editableMarker = null
      this.editableMarkerLocated = false
      this.newLatLng = null
      this.newPolyline = null
      this.startEdit = false
      this.editType = null
      this.submitMethod = null

      // Park
      this.parkLoading = true
      if (this.parkDataRecovered) {
        this.parkDataRecovered.description = null
        this.parkDataRecovered.id = null
      }

      // Approach
      this.approachLoading = true
      if (this.approachDataRecovered) {
        this.approachDataRecovered.description = null
        this.approachDataRecovered.approach_type = null
        this.approachDataRecovered.id = null
      }
      if (getGeoJson) {
        this.getCragGeoJson()
      } else {
        this.geoJsons = JSON.parse(JSON.stringify(this.savedGeoJsons))
      }
    },

    falseModelLoader () {
      this.parkLoading = false
      this.approachLoading = false
      this.rockBarLoading = false
      this.updateCrag = false
    },

    // MARKER
    startAddMarker (type) {
      if (this.startEdit) { return false }

      this.autoCollapse()
      this.saveGeoJson()
      this.startEdit = true
      this.editType = type
      this.submitMethod = 'post'
      this.falseModelLoader()
      this.editableMarker = this.map.editTools.startMarker(null, { icon: this.editableIcon })
      this.editableMarker.on('editable:drawing:commit', () => { this.editableMarkerMove(this.editableMarker) })
      this.editableMarker.on('editable:dragend', () => { this.editableMarkerMove(this.editableMarker) })
    },

    startEditMarker (marker, feature) {
      if (this.startEdit) { return false }

      this.autoCollapse()
      this.saveGeoJson()
      if (feature.properties.type === 'Park') {
        this.getPark(feature.properties.id)
      }
      marker.setIcon(this.editableIcon)
      marker.enableEdit()
      this.submitMethod = 'put'
      this.startEdit = true
      this.editType = feature.properties.type
      marker.on('editable:drawing:commit', () => { this.editableMarkerMove(marker) })
      marker.on('editable:dragend', () => { this.editableMarkerMove(marker) })
    },

    editableMarkerMove (marker) {
      if (marker && marker?._latlng?.lat !== null) {
        this.newLatLng = marker._latlng
        this.editableMarkerLocated = true
      }
    },

    // POLYLINE
    startAddPolyline (type) {
      if (this.startEdit) { return false }

      this.autoCollapse()
      this.saveGeoJson()
      this.startEdit = true
      this.editType = type
      this.submitMethod = 'post'
      this.falseModelLoader()
      this.editableMarker = this.map.editTools.startPolyline(null, { color: 'rgb(255, 85, 153)', weight: 4 })
      if (type === 'RockBar') {
        this.editableMarker.setText('• ', { offset: 12, repeat: true, attributes: { fill: 'rgb(255, 85, 153)' }, below: true })
      }
      this.editableMarker.on('editable:drawing:commit', () => { this.editablePolylineMove(this.editableMarker) })
      this.editableMarker.on('editable:drawing:clicked', () => { this.editablePolylineMove(this.editableMarker) })
    },

    startEditPolyline (polyline, feature) {
      if (this.startEdit) { return false }

      this.autoCollapse()
      this.saveGeoJson()
      if (feature.properties.type === 'Approach') { this.getApproach(feature.properties.id) }
      if (feature.properties.type === 'RockBar') { this.getRockBar(feature.properties.id) }

      polyline.setStyle({ color: 'rgb(255, 85, 153)' })
      polyline.enableEdit()
      this.submitMethod = 'put'
      this.startEdit = true
      this.editType = feature.properties.type
      polyline.on('editable:editing', () => { this.editablePolylineMove(polyline) })
      this.editableMarker = polyline
    },

    editablePolylineMove (polyline) {
      if (polyline && polyline?._latlngs !== null) {
        this.newPolyline = this.latLgnToArray([polyline._latlngs])
        this.editablePolylineLocated = true
      }
    },

    reversePolyline () {
      this.editableMarker.editor.disable()
      this.editableMarker.setLatLngs(this.editableMarker.getLatLngs().reverse())
      this.editableMarker.enableEdit()
      if (this.submitMethod === 'post') {
        this.editableMarker.editor.continueBackward()
      }
      this.editablePolylineMove(this.editableMarker)
    },

    // UPDATE CRAG LOCATION
    editCragLocation () {
      this.updateCrag = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/public/crags/${this.crag.id}`, {
          crag: {
            id: this.crag.id,
            latitude: this.newLatLng.lat,
            longitude: this.newLatLng.lng
          }
        })
        .then(() => {
          this.reloadData()
        })
        .finally(() => {
          this.updateCrag = false
        })
    },

    // GETTERS
    getPark (id) {
      this.parkLoading = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/parks/${id}`)
        .then((resp) => {
          this.parkDataRecovered ||= {}
          this.parkDataRecovered.id = resp.data.id
          this.parkDataRecovered.description = resp.data.description
          this.newLatLng = { lat: resp.data.latitude, lng: resp.data.longitude }
          this.editableMarkerLocated = true
        })
        .finally(() => {
          this.parkLoading = false
        })
    },

    getApproach (id) {
      this.approachLoading = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/approaches/${id}`)
        .then((resp) => {
          this.approachDataRecovered ||= {}
          this.approachDataRecovered.id = resp.data.id
          this.approachDataRecovered.description = resp.data.description
          this.approachDataRecovered.approach_type = resp.data.approach_type
          this.newPolyline = resp.data.polyline
          this.editablePolylineLocated = true
        })
        .finally(() => {
          this.approachLoading = false
        })
    },

    getRockBar (id) {
      this.rockBarLoading = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/rock_bars/${id}`)
        .then((resp) => {
          this.rockBarDataRecovered ||= {}
          this.rockBarDataRecovered.id = resp.data.id
          this.rockBarDataRecovered.crag_sector_id = resp.data.crag_sector_id
          this.newPolyline = resp.data.polyline
          this.editablePolylineLocated = true
        })
        .finally(() => {
          this.rockBarLoading = false
        })
    }
  }
}
</script>

<style scoped lang="scss">
.crag-edit-map-area {
  height: 100%;
  width: 100%;
  position: relative;
  .crag-edit-map-card {
    z-index: 6;
    position: absolute;
    top: 10px;
    left: 10px;
    width: 450px;
    max-width: calc(100% - 60px);
  }
  .collapse-card {
    transition: background-color 0.3s;
    cursor: pointer;
    .--animate-arrow {
      animation-name: open-card-animation;
      animation-duration: 1s;
      animation-timing-function: linear;
      animation-delay: 0s;
      animation-iteration-count: infinite;
      animation-direction: normal;
      animation-play-state: running;
    }
  }
}
.v-theme--light {
  .crag-edit-map-area {
    .collapse-card {
      &:hover {
        background-color: rgba(0, 0, 0, 0.1);
      }
    }
  }
}
.v-theme--dark {
  .crag-edit-map-area {
    .collapse-card {
      &:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }
    }
  }
}

@keyframes open-card-animation {
  0% {
    transform: translateY(0);
  }
  75% {
    transform: translateY(5px);
  }
  100% {
    transform: translateY(0);
  }
}
</style>
