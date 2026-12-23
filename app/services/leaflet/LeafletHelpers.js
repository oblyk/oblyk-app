import L from 'leaflet'
import { AppEnv } from '~/services/app-env/AppEnv'

// Helpers shared by Leaflet maps.
// Rule: Leaflet objects (map, layers) must never be declared in data(). They are stored on the instance
// (this.map = …) to stay non-reactive: a Leaflet object turned into a reactive proxy no longer works.

const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/about/">Open Street Map</a> contributors'

// Available base layers, by key.
// The lists offered in LeafletLayerSelector map a "title" (i18n label components.map.layers.<title>
// and key saved in localStorage) to one of these layers: e.g. { title: 'satellite', ...BASE_LAYERS.esriSatellite }
export const BASE_LAYERS = Object.freeze({
  relief: {
    name: 'Eseri Topo',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: `&copy; <a href="https://www.esrifrance.fr/">Esri</a> ${OSM_ATTRIBUTION}`
  },
  reliefMapbox: {
    name: 'Mapbox Outdoor',
    url: `https://api.mapbox.com/styles/v1/${AppEnv.mapboxTerrainStyle}/tiles/256/{z}/{x}/{y}@2x?access_token=${AppEnv.mapboxToken}`,
    attribution: `&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> ${OSM_ATTRIBUTION}`
  },
  esriSatellite: {
    name: 'Eseri Satelite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: `&copy; <a href="https://www.esrifrance.fr/">Esri</a> ${OSM_ATTRIBUTION}`
  },
  satellite: {
    name: 'Mapbox',
    url: `https://api.mapbox.com/styles/v1/${AppEnv.mapboxSatelliteStyle}/tiles/256/{z}/{x}/{y}@2x?access_token=${AppEnv.mapboxToken}`,
    attribution: `&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> ${OSM_ATTRIBUTION}`
  },
  detailedRelief: {
    name: 'CyclOSM',
    url: 'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
    attribution: `&copy; <a href="https://www.cyclosm.org">CyclOSM</a> ${OSM_ATTRIBUTION}`
  }
})

// Creates the Leaflet layer of a base layer (catalog key or { url, attribution } definition)
export function baseTileLayer (keyOrLayer, options = {}) {
  const layer = typeof keyOrLayer === 'string' ? BASE_LAYERS[keyOrLayer] : keyOrLayer
  return L.tileLayer(layer.url, { attribution: layer.attribution, ...options })
}

// Displays the base layer `layer` ({ url, attribution }) instead of `currentTileLayer`.
// Returns the displayed layer (the same one if the base layer does not change). The attribution follows the layer.
export function switchTileLayer (map, currentTileLayer, layer, options = {}) {
  if (currentTileLayer && currentTileLayer.options.sourceUrl === layer.url) {
    return currentTileLayer
  }
  if (currentTileLayer) {
    map.removeLayer(currentTileLayer)
  }
  return baseTileLayer(layer, { sourceUrl: layer.url, ...options }).addTo(map)
}

// Places an element rendered by Vue (e.g. this.$refs.selector.$el) in a Leaflet control: the element is
// moved to the map corner and clicks are not passed to the map. Vue keeps updating the element.
export function addVueControl (map, element, position = 'topright') {
  const VueControl = L.Control.extend({
    onAdd () {
      return element
    }
  })
  L.DomEvent.disableClickPropagation(element)
  return new VueControl({ position }).addTo(map)
}

// Cleanly destroys a map (call it in beforeUnmount)
export function destroyMap (map) {
  if (map) {
    map.off()
    map.remove()
  }
}
