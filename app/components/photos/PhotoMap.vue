<template>
  <div
    ref="map"
    class="photo-map"
  />
</template>

<script>
import L from 'leaflet'
import { MapMarkerHelpers } from '@/mixins/MapMarkerHelpers'
import { baseTileLayer, destroyMap } from '~/services/leaflet/LeafletHelpers'
import 'leaflet/dist/leaflet.css'

export default {
  name: 'PhotoMap',
  mixins: [MapMarkerHelpers],
  props: {
    photo: {
      type: Object,
      required: true
    }
  },

  watch: {
    photo () {
      if (!this.map) { return }
      this.map.panTo(this.photoLatLng())
      this.setGeoJson()
    }
  },

  mounted () {
    // Objets Leaflet volontairement hors de data() : ils doivent rester non réactifs
    this.map = L.map(this.$refs.map, {
      center: this.photoLatLng(),
      zoom: 14,
      zoomControl: false,
      worldCopyJump: true
    })
    L.control.zoom({ position: 'topright' }).addTo(this.map)
    baseTileLayer('relief').addTo(this.map)
    this.geoJsonLayer = L.geoJSON(null, {
      pointToLayer: (feature, latLng) => {
        return L.marker(latLng, { icon: L.icon(this.markers[feature.properties.icon]) })
      }
    }).addTo(this.map)
    this.setGeoJson()
  },

  beforeUnmount () {
    destroyMap(this.map)
    this.map = null
    this.geoJsonLayer = null
  },

  methods: {
    photoLatLng () {
      return [
        parseFloat(this.photo.illustrable.location[0]),
        parseFloat(this.photo.illustrable.location[1])
      ]
    },

    setGeoJson () {
      this.geoJsonLayer.clearLayers()
      this.geoJsonLayer.addData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: {
              type: 'Photo',
              icon: 'photo-marker'
            },
            geometry: {
              type: 'Point',
              coordinates: [
                parseFloat(this.photo.illustrable.location[1]),
                parseFloat(this.photo.illustrable.location[0]),
                0.0
              ]
            }
          }
        ]
      })
    }
  }
}
</script>

<style>
.photo-map {
  height: 350px;
  width: 350px;
}
</style>
