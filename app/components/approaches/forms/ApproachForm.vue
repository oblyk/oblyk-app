<template>
  <div>
    <spinner v-if="loadingGeoJson" />

    <v-form
      v-if="!loadingGeoJson"
      @submit.prevent="submit()"
    >
      <approach-type-input
        v-model="data.approach_type"
      />

      <v-textarea
        v-model="data.description"
        variant="outlined"
        required
        hide-details
        :label="$t('models.cragSector.description')"
      />

      <div v-if="map">
        <p v-if="!isEditingForm()" class="mb-4">
          {{ $t('components.approach.newPolylineExplain') }}
        </p>

        <p v-if="isEditingForm()" class="mb-4">
          {{ $t('components.approach.editPolylineExplain') }}
        </p>

        <div
          ref="approachMap"
          class="mt-5 approach-editable-map"
          style="height: 500px; width: 100%"
        />
        <!-- Contrôle déplacé dans la carte à sa création (voir addVueControl) -->
        <div class="d-none">
          <leaflet-layer-selector
            ref="leafletLayerSelector"
            v-model="layerIndex"
            :layers="layers"
          />
        </div>
      </div>

      <submit-form
        class="mt-2"
        :rounded-overlay="true"
        :go-back-btn="backBtn"
        :overlay="submitOverlay"
        :submit-local-key="submitText()"
      />
    </v-form>
  </div>
</template>

<script>
import L from 'leaflet'
import 'leaflet-editable'
import { FormHelpers } from '@/mixins/FormHelpers'
import { MapMarkerHelpers } from '@/mixins/MapMarkerHelpers'
import { MapPopupHelpers } from '@/mixins/MapPopupHelpers'
import Spinner from '@/components/layouts/Spiner'
import SubmitForm from '@/components/forms/SubmitForm'
import LeafletLayerSelector from '@/components/maps/leafletControls/LeafletLayerSelector'
import 'leaflet/dist/leaflet.css'
import ApproachTypeInput from '@/components/forms/ApproachTypeInput'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { BASE_LAYERS, switchTileLayer, addVueControl, destroyMap } from '~/services/leaflet/LeafletHelpers'

export default {
  name: 'ApproachFrom',
  components: {
    ApproachTypeInput,
    LeafletLayerSelector,
    SubmitForm,
    Spinner
  },
  mixins: [FormHelpers, MapMarkerHelpers, MapPopupHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    },
    approach: {
      type: Object,
      default: null
    },
    callback: {
      type: Function,
      default: null
    },
    map: {
      type: Boolean,
      default: true
    },
    backBtn: {
      type: Boolean,
      default: true
    }
  },

  data () {
    return {
      loadingGeoJson: true,
      geoJsons: [],
      data: {
        id: this.approach?.id,
        description: this.approach?.description,
        polyline: this.approach?.polyline,
        approach_type: this.approach?.approach_type,
        crag_id: this.approach?.crag_id ?? this.crag.id
      },
      layerIndex: 0,
      layers: [
        { title: 'relief', ...BASE_LAYERS.relief },
        { title: 'satellite', ...BASE_LAYERS.esriSatellite },
        { title: 'detailedRelief', ...BASE_LAYERS.detailedRelief }
      ]
    }
  },

  computed: {
    center () {
      return [this.crag.latitude, this.crag.longitude]
    }
  },

  watch: {
    'approach.polyline': {
      handler () {
        this.data.polyline = this.approach.polyline
        if (this.approachPolyline) {
          this.approachPolyline.setLatLngs(this.approach.polyline)
        }
      },
      deep: true
    },

    // Mêmes règles que vue2-leaflet : on ne recentre que si le centre demandé change
    center (newCenter) {
      if (!this.approachMap) { return }
      const center = L.latLng(newCenter)
      if (!center.equals(this.lastSetCenter)) {
        this.lastSetCenter = center
        this.approachMap.panTo(center)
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

  mounted () {
    if (this.map) {
      this.getGeoJsonAround()
    } else {
      this.loadingGeoJson = false
    }
  },

  beforeUnmount () {
    destroyMap(this.approachMap)
    this.approachMap = null
    this.tileLayer = null
    this.geoJsonLayer = null
    this.approachPolyline = null
    this.newApproachPolyline = null
  },

  methods: {
    // Crée la carte quand son conteneur est affiché (après le chargement du GeoJSON voisin).
    // Objets Leaflet volontairement hors de data() : ils doivent rester non réactifs.
    initMap () {
      if (this.approachMap || !this.$refs.approachMap) { return }
      this.lastSetCenter = L.latLng(this.center)
      this.approachMap = L.map(this.$refs.approachMap, {
        center: this.lastSetCenter,
        zoom: 15,
        zoomControl: false,
        editable: true
      })
      L.control.zoom({ position: 'topright' }).addTo(this.approachMap)
      addVueControl(this.approachMap, this.$refs.leafletLayerSelector.$el, 'topright')
      this.setTileLayer()

      this.geoJsonLayer = L.geoJSON(null, {
        onEachFeature: (feature, layer) => {
          layer.bindPopup(this.getHtmlPopup(feature))
        },
        pointToLayer: (feature, latLng) => {
          return L.marker(latLng, { icon: L.icon(this.markers[feature.properties.icon]) })
        }
      }).addTo(this.approachMap)
      this.setGeoJsons()

      if (this.approach) {
        this.approachPolyline = L.polyline(this.approach.polyline, {
          fillOpacity: 0,
          weight: 2,
          dashArray: '5px'
        }).addTo(this.approachMap)
        this.approachPolyline.enableEdit()
      }

      if (!this.isEditingForm()) {
        this.newApproachPolyline = this.approachMap.editTools.startPolyline()
      }
    },

    setTileLayer () {
      if (!this.approachMap) { return }
      this.tileLayer = switchTileLayer(this.approachMap, this.tileLayer, this.layers[this.layerIndex])
    },

    setGeoJsons () {
      if (!this.geoJsonLayer) { return }
      this.geoJsonLayer.clearLayers()
      if (this.geoJsons) {
        this.geoJsonLayer.addData(this.geoJsons)
      }
    },

    submit () {
      this.submitOverlay = true

      if (this.map) {
        if (this.isEditingForm()) {
          this.data.polyline = this.latLngToArray(this.approachPolyline.getLatLngs())
        } else {
          this.data.polyline = this.latLngToArray(this.newApproachPolyline.getLatLngs())
        }
      }

      const promise = this.isEditingForm()
        ? new OblykApi(this.$axios, this.$auth).put(`/public/crags/${this.data.crag_id}/approaches/${this.data.id}`, this.data)
        : new OblykApi(this.$axios, this.$auth).post(`/public/crags/${this.data.crag_id}/approaches`, this.data)

      promise
        .then((resp) => {
          if (this.callback) {
            this.callback(resp.data)
          } else {
            this.$router.push(`${this.crag.app_path}/maps`)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'approach')
        })
        .then(() => {
          this.submitOverlay = false
        })
    },

    latLngToArray (latLngs) {
      const latLngArray = []
      for (const latLng of latLngs) {
        latLngArray.push([latLng.lat, latLng.lng])
      }
      return latLngArray
    },

    getGeoJsonAround () {
      this.loadingGeoJson = true
      const approachId = this.isEditingForm() ? this.approach.id : null
      new OblykApi(this.$axios, this.$auth)
        .get(
          `/public/crags/${this.data.crag_id}/approaches/geo_json_around`,
          { exclude_id: approachId }
        )
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
        })
        .finally(() => {
          this.loadingGeoJson = false
          this.$nextTick(() => { this.initMap() })
        })
    }
  }
}
</script>

<style scoped lang="scss">
.approach-editable-map {
  border-radius: 4px;
}
</style>
