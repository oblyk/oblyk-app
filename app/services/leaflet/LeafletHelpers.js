import L from 'leaflet'
import { AppEnv } from '~/services/app-env/AppEnv'

// Utilitaires communs aux cartes Leaflet (utilisées sans vue2-leaflet).
// Règle : les objets Leaflet (carte, couches) ne doivent jamais être déclarés dans data().
// On les range sur l'instance (this.map = …) pour qu'ils restent non réactifs :
// en Vue 3, un objet Leaflet transformé en proxy réactif ne fonctionne plus.

const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/about/">Open Street Map</a> contributors'

// Fonds de carte disponibles, par clé.
// Les listes proposées dans LeafletLayerSelector associent un « title » (libellé i18n
// components.map.layers.<title> et clé mémorisée dans localStorage) à un de ces fonds :
// ex. { title: 'satellite', ...BASE_LAYERS.esriSatellite }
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

// Crée la couche Leaflet d'un fond de carte (clé du catalogue ou définition { url, attribution })
export function baseTileLayer (keyOrLayer, options = {}) {
  const layer = typeof keyOrLayer === 'string' ? BASE_LAYERS[keyOrLayer] : keyOrLayer
  return L.tileLayer(layer.url, { attribution: layer.attribution, ...options })
}

// Affiche le fond de carte `layer` ({ url, attribution }) à la place de `currentTileLayer`.
// Renvoie la couche affichée (la même si le fond ne change pas). L'attribution suit la couche.
export function switchTileLayer (map, currentTileLayer, layer, options = {}) {
  if (currentTileLayer && currentTileLayer.options.sourceUrl === layer.url) {
    return currentTileLayer
  }
  if (currentTileLayer) {
    map.removeLayer(currentTileLayer)
  }
  return baseTileLayer(layer, { sourceUrl: layer.url, ...options }).addTo(map)
}

// Place un élément rendu par Vue (ex. this.$refs.selector.$el) dans un contrôle Leaflet,
// comme le faisait <l-control> de vue2-leaflet : l'élément est déplacé dans le coin de la carte
// et les clics ne sont pas transmis à la carte. Vue continue de mettre à jour l'élément.
export function addVueControl (map, element, position = 'topright') {
  const VueControl = L.Control.extend({
    onAdd () {
      return element
    }
  })
  L.DomEvent.disableClickPropagation(element)
  return new VueControl({ position }).addTo(map)
}

// Détruit proprement une carte (à appeler dans beforeDestroy / beforeUnmount)
export function destroyMap (map) {
  if (map) {
    map.off()
    map.remove()
  }
}
