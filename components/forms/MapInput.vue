<template>
  <div class="mb-7">
    <p class="subtitle-2 mb-0">
      {{ $t(titleKey) }}
    </p>
    <p class="mb-1 caption">
      <cite>{{ $t('components.map.input.explain') }}</cite>
    </p>
    <div class="map-selector">
      <div
        ref="map"
        class="map-input-leaflet"
      />
      <!-- Contrôle déplacé dans la carte au mounted (voir addVueControl) -->
      <div class="d-none">
        <leaflet-layer-selector
          ref="leafletLayerSelector"
          v-model="layerIndex"
          :layers="layers"
        />
      </div>
    </div>
    <p class="caption mt-1">
      <cite v-if="modelValue.latitude">
        [{{ modelValue.latitude }}, {{ modelValue.longitude }}]
        {{ modelValue.country }}({{ modelValue.country_code }}) -
        {{ modelValue.region }}
      </cite>
    </p>
  </div>
</template>

<script>
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import OsmNominatim from '~/services/osm-nominatim'
import LeafletLayerSelector from '@/components/maps/leafletControls/LeafletLayerSelector'
import { MapMarkerHelpers } from '@/mixins/MapMarkerHelpers'
import { MapPopupHelpers } from '@/mixins/MapPopupHelpers'
import { BASE_LAYERS, switchTileLayer, addVueControl, destroyMap } from '~/services/leaflet/LeafletHelpers'

const LAYER_KEYS = ['relief', 'reliefMapbox', 'satellite', 'detailedRelief']

export default {
  name: 'MapInput',
  components: {
    LeafletLayerSelector
  },
  mixins: [MapMarkerHelpers, MapPopupHelpers],

  model: { prop: 'modelValue', event: 'update:modelValue' },

  props: {
    modelValue: {
      type: Object,
      default: null
    },
    defaultLatitude: {
      type: [Number, String],
      required: false,
      default: 47
    },
    defaultLongitude: {
      type: [Number, String],
      required: false,
      default: 3.1
    },
    defaultZoom: {
      type: Number,
      default: 5
    },
    styleMap: {
      type: String,
      default: 'outdoor',
      required: false
    },
    geoJsons: {
      type: Object,
      default: null
    },
    titleKey: {
      type: String,
      default: 'components.map.input.title'
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      mapValue: this.modelValue,
      layerIndex: 0,
      layers: LAYER_KEYS.map(key => ({ title: key, ...BASE_LAYERS[key] }))
    }
  },

  computed: {
    center () {
      return [this.defaultLatitude || 47, this.defaultLongitude || 3.1]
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

    defaultZoom (zoom) {
      if (this.map && zoom !== null && zoom !== undefined) {
        this.map.setZoom(zoom)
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

  beforeMount () {
    this.layerIndex = 0
  },

  mounted () {
    // Objets Leaflet volontairement hors de data() : ils doivent rester non réactifs
    this.lastSetCenter = L.latLng(this.center)
    this.map = L.map(this.$refs.map, {
      center: this.lastSetCenter,
      zoom: this.defaultZoom,
      zoomControl: false,
      worldCopyJump: true
    })
    this.map.on('click', this.clickOnMap)
    L.control.zoom({ position: 'topright' }).addTo(this.map)
    addVueControl(this.map, this.$refs.leafletLayerSelector.$el, 'topright')
    this.setTileLayer()

    this.geoJsonLayer = L.geoJSON(null, {
      onEachFeature: (feature, layer) => {
        layer.bindPopup(this.getHtmlPopup(feature))
      },
      pointToLayer: (feature, latLng) => {
        return L.marker(latLng, { icon: L.icon(this.markers[feature.properties.icon]) })
      }
    }).addTo(this.map)
    this.setGeoJsons()

    this.draggableMarker = L.marker(this.lastSetCenter, {
      draggable: true,
      icon: L.icon({
        iconUrl: '/markers/new-marker.png',
        iconSize: [23, 30],
        iconAnchor: [11.5, 30],
        popupAnchor: [0, 0]
      })
    }).addTo(this.map)
    this.draggableMarker.on('dragend', this.onMarkerDragEnd)
  },

  beforeDestroy () {
    destroyMap(this.map)
    this.map = null
    this.tileLayer = null
    this.geoJsonLayer = null
    this.draggableMarker = null
  },

  methods: {
    setTileLayer () {
      if (!this.map) { return }
      this.tileLayer = switchTileLayer(this.map, this.tileLayer, this.layers[this.layerIndex])
    },

    setGeoJsons () {
      if (!this.geoJsonLayer) { return }
      this.geoJsonLayer.clearLayers()
      if (this.geoJsons) {
        this.geoJsonLayer.addData(this.geoJsons)
      }
    },

    onMarkerDragEnd () {
      const center = this.draggableMarker.getLatLng()
      this.mapValue.latitude = center.lat.toPrecision(6)
      this.mapValue.longitude = center.lng.toPrecision(6)
      this.addressDetail()
    },

    clickOnMap (e) {
      this.$refs.leafletLayerSelector.hideLeafletMapLayerSelector()
      this.mapValue.latitude = e.latlng.lat.toPrecision(6)
      this.mapValue.longitude = e.latlng.lng.toPrecision(6)
      const newLatLng = L.latLng(this.modelValue.latitude, this.modelValue.longitude)
      if (!newLatLng.equals(this.draggableMarker.getLatLng())) {
        this.draggableMarker.setLatLng(newLatLng)
      }
      this.addressDetail()
    },

    addressDetail () {
      new OsmNominatim()
        .reverseGeocoding(this.mapValue.latitude, this.mapValue.longitude)
        .then((resp) => {
          const address = resp.data.address
          const cityAddress = (address.house_number) ? `${address.house_number}, ${address.road}` : address.road

          this.mapValue.city = address.city || address.town || address.village
          this.mapValue.big_city = address.municipality
          this.mapValue.country = address.country
          this.mapValue.code_country = address.country_code
          this.mapValue.postal_code = address.postcode
          this.mapValue.region = address.county || address.state
          this.mapValue.address = cityAddress
          this.$emit('update:modelValue', this.mapValue)
        })
    }
  }
}
</script>
<style lang="scss">
.map-selector {
  width: 100%;
  height: 350px;

  .map-input-leaflet {
    width: 100%;
    height: 100%;
  }

  .leaflet-container {
    cursor: crosshair;
  }
}
</style>
