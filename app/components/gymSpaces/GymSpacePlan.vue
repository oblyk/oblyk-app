<template>
  <div ref="map-area" class="gym-space-map">
    <spinner v-if="reloadingData" />

    <!-- Carte Leaflet créée dans initMap (détruite et recréée au rechargement des données) -->
    <div
      v-if="!reloadingData"
      ref="map"
      style="height: 100%; width: 100%"
    />

    <!-- Contrôle déplacé dans la carte à sa création (voir addVueControl) -->
    <div class="d-none">
      <div ref="mapViewControl" class="leaflet-bar">
        <a @click="setMapView">
          <v-icon theme="light" size="small" color="black">
            {{ mdiArrowExpandAll }}
          </v-icon>
        </a>
      </div>
    </div>
  </div>
</template>

<script>
import { mdiArrowExpandAll } from '@mdi/js'
import L from 'leaflet'
import 'leaflet-editable'
import OblykApi from '~/services/oblyk-api/OblykApi'
import 'leaflet/dist/leaflet.css'
import { MapDrawingHelpers } from '@/mixins/MapDrawingHelpers'
import Spinner from '@/components/layouts/Spiner'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { addVueControl, destroyMap } from '~/services/leaflet/LeafletHelpers'

const MIN_ZOOM = -2
const DEFAULT_SECTOR_COLOR = 'rgb(49, 153, 78)'

export default {
  name: 'GymSpacePlan',
  components: {
    Spinner
  },
  mixins: [MapDrawingHelpers, ImageVariantHelpers],

  props: {
    gymSpace: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiArrowExpandAll
    }
  },

  data () {
    return {
      reloadingData: false,
      editingSectorId: null,
      isNewPolygon: false,
      savingPolygon: false,
      gymSpaceData: this.gymSpace,
      testColour: null
    }
  },

  computed: {
    url () {
      return this.imageVariant(this.gymSpaceData.attachments.plan, { fit: 'scale-down', height: 4000, width: 4000 })
    },

    sectorPolygons () {
      const sectorPolygon = []
      for (const sector of this.gymSpaceData.gym_sectors || []) {
        if (sector.polygon) { sectorPolygon.push(sector) }
      }
      return sectorPolygon
    },

    sectorColor () {
      return this.testColour || this.gymSpace.sectors_color || DEFAULT_SECTOR_COLOR
    },

    bounds () {
      return [[0, 0], [this.gymSpaceData.scheme_height / 6, this.gymSpaceData.scheme_width / 6]]
    },

    activeGymSectorId () {
      return this.$route.query.sector
    }
  },

  watch: {
    activeGymSectorId () {
      if (this.activeGymSectorId) {
        this.activeSector(this.activeGymSectorId)
      } else {
        this.clearSectorSelection()
      }
    },

    // Le conteneur de la carte disparaît pendant le rechargement : on détruit la carte avant
    // et on la recrée ensuite (comme le v-if sur <editable-map> le faisait)
    reloadingData (reloading) {
      if (reloading) {
        this.removeMap()
      } else {
        this.$nextTick(() => { this.initMap() })
      }
    },

    sectorColor (color) {
      for (const layer of Object.values(this.sectorLayers)) {
        layer.setStyle({ color, fillColor: color })
      }
    }
  },

  created () {
    // Objets Leaflet volontairement hors de data() : ils doivent rester non réactifs
    this.map = null
    this.drawingSectorPolygon = null
    this.sectorLayers = {}
  },

  mounted () {
    this.$bus.on('startEditSectorPolygon', this.startEditSectorPolygon)
    this.$bus.on('activeSector', this.activeSector)
    this.$bus.on('stopEditingSectorPolygon', this.stopEditingSectorPolygon)
    this.$bus.on('setMapViewOnSector', this.activeAndSetMapViewOnSector)
    this.$bus.on('setMapView', this.setMapView)
    this.$bus.on('setTestColour', this.setTestColour)

    this.initMap()

    if (this.activeGymSectorId) {
      setTimeout(() => {
        this.activeSector(this.activeGymSectorId)
      }, 500)
    }
  },

  beforeUnmount () {
    this.$bus.off('startEditSectorPolygon', this.startEditSectorPolygon)
    this.$bus.off('activeSector', this.activeSector)
    this.$bus.off('stopEditingSectorPolygon', this.stopEditingSectorPolygon)
    this.$bus.off('setMapViewOnSector', this.activeAndSetMapViewOnSector)
    this.$bus.off('setMapView', this.setMapView)
    this.$bus.off('setTestColour', this.setTestColour)
    this.removeMap()
  },

  methods: {
    setTestColour (color) {
      this.testColour = color
    },

    initMap () {
      if (this.map || !this.$refs.map) { return }

      this.map = L.map(this.$refs.map, {
        crs: L.CRS.Simple,
        minZoom: MIN_ZOOM,
        center: [0, 0],
        zoom: 0,
        zoomControl: false,
        zoomSnap: 0.2,
        zoomDelta: 0.2,
        editable: true
      })
      this.map.on('click', this.closeOpenedRoute)
      L.imageOverlay(this.url, this.bounds).addTo(this.map)
      L.control.zoom({ position: 'topright' }).addTo(this.map)
      addVueControl(this.map, this.$refs.mapViewControl, 'topright')

      this.sectorLayers = {}
      for (const sector of this.sectorPolygons) {
        const layer = L.polygon(JSON.parse(sector.polygon), {
          fillOpacity: 0,
          weight: 2,
          dashArray: '5px',
          color: this.sectorColor,
          fillColor: this.sectorColor
        })
        layer.on('click', () => { this.filterBySector(sector.id) })
        layer.addTo(this.map)
        this.sectorLayers[String(sector.id)] = layer
      }

      this.setMapView()
    },

    removeMap () {
      destroyMap(this.map)
      this.map = null
      this.drawingSectorPolygon = null
      this.sectorLayers = {}
    },

    sectorLayer (gymSectorId) {
      return this.sectorLayers[String(gymSectorId)]
    },

    closeOpenedRoute () {
      if (this.$route.query.route) {
        this.$router.push({
          path: this.$route.path
        })
      }
    },

    setMapView () {
      if (!this.map) { return }
      const paddingBottom = this.$vuetify.display.mobile ? 240 : 0
      this.map.fitBounds(
        this.bounds,
        {
          paddingTopLeft: [0, 0],
          paddingBottomRight: [0, paddingBottom]
        }
      )
    },

    activeAndSetMapViewOnSector (gymSectorId) {
      this.activeSector(gymSectorId)
      this.setMapViewOnSector(gymSectorId)
    },

    setMapViewOnSector (gymSectorId, maintainZoom = true) {
      const polygonSector = this.sectorLayer(gymSectorId)
      if (!this.map || !polygonSector) { return }
      const paddingBottom = this.$vuetify.display.mobile ? 240 : 0
      this.map.fitBounds(
        polygonSector.getBounds(),
        {
          paddingTopLeft: [0, 0],
          paddingBottomRight: [0, paddingBottom],
          animate: true,
          maxZoom: maintainZoom ? this.map.getZoom() : null
        }
      )
    },

    startEditSectorPolygon (gymSectorId) {
      const polygonSector = this.sectorLayer(gymSectorId)
      this.editingSectorId = gymSectorId

      if (polygonSector) {
        polygonSector.enableEdit()
        this.drawingSectorPolygon = polygonSector
        this.isNewPolygon = false
        this.setMapViewOnSector(gymSectorId, false)
      } else {
        this.drawingSectorPolygon = this.map.editTools.startPolygon()
        this.isNewPolygon = true
      }
    },

    stopEditingSectorPolygon () {
      this.map.editTools.commitDrawing()
      this.map.editTools.stopDrawing()
      this.drawingSectorPolygon.disableEdit()
      this.saveSectorPolygon(this.drawingSectorPolygon.getLatLngs())
      this.setMapView()
    },

    clearSectorSelection () {
      for (const layer of Object.values(this.sectorLayers)) {
        layer.setStyle({ weight: 2, fillOpacity: 0, dashArray: '5px' })
      }
    },

    activeSector (gymSectorId) {
      this.clearSectorSelection()
      const polygonSector = this.sectorLayer(gymSectorId)
      if (polygonSector) {
        polygonSector.setStyle({ fillOpacity: 0.5, weight: 3, dashArray: 'none' })
      }
    },

    saveSectorPolygon (polygon) {
      if (this.savingPolygon) { return }

      this.savingPolygon = true
      const data = {
        gym_id: this.gymSpaceData.gym.id,
        gym_space_id: this.gymSpaceData.id,
        id: this.editingSectorId,
        polygon: JSON.stringify(this.latLgnToArray(polygon))
      }
      if (this.isNewPolygon) { this.reloadingData = true }
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${data.gym_id}/gym_spaces/${data.gym_space_id}/gym_sectors/${data.id}`, {
          gym_sector: data
        })
        .then(() => {
          if (this.isNewPolygon) { this.reloadGymSpaceData() }
        })
        .catch(() => {
          this.reloadingData = false
        })
        .finally(() => {
          this.savingPolygon = false
        })
    },

    reloadGymSpaceData () {
      this.reloadingData = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gymSpaceData.gym.id}/gym_spaces/${this.gymSpaceData.id}`)
        .then((resp) => {
          const gymSpace = resp.data
          this.gymSpaceData = gymSpace
          this.$bus.emit('ReFetchGymSpace', gymSpace)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymSpace')
        })
        .finally(() => {
          this.reloadingData = false
        })
    },

    filterBySector (sectorId) {
      const query = { ...this.$route.query }
      query.sector = sectorId
      this.$router.push({ path: this.$route.path, query })
      this.activeSector(sectorId)
    }
  }
}
</script>
<style lang="scss">
.gym-space-map {
  top: 64px;
  width: 100%;
  height: 100%;

  .leaflet-pane {
    z-index: 4;
  }

  .absolut-edit-btn {
    position: absolute;
    bottom: 5px;
    left: 5px;
  }
}
.v-theme--light {
  .gym-space-map {
    .leaflet-container {
      background-color: rgb(240, 240, 245);
    }
  }
}
.v-theme--dark {
  .gym-space-map {
    .leaflet-container {
      background-color: rgb(18, 18, 18);
    }
  }
}

@media only screen and (max-width: 700px) {
  .gym-space-map {
    top: 48px;
    left: 0;
    width: 100vw !important;
    height: calc(100vh - 60px);
  }
}
.leaflet-interactive {
  transition: fill-opacity 0.3s;
  &:hover {
    stroke-width: 3px;
    stroke-dasharray: none;
    fill-opacity: 0.2;
  }
  &.active {
    fill-opacity: 0.5;
    stroke-width: 3px;
    stroke-dasharray: none;
    fill: white;
    stroke: white;
  }
}
</style>
