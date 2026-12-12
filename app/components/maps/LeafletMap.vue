<!-- Pas de <client-only> racine (comme dans le PoC, étape 0.d) : en Vue 3, quand <client-only> affiche son
     contenu après le montage, le hook `updated` de ce composant n'est pas appelé et la carte n'était jamais
     créée. Les composants et pages qui utilisent la carte l'entourent déjà de <client-only>. -->
<template>
  <div
    class="leaflet-map"
    :class="additionalClass"
  >
    <div
      v-if="magicCard || cragMapFilter || gymMapFilter"
      class="leaflet-map-search-card pa-2"
    >
      <!-- CRAG MAP FILTER -->
      <div v-if="cragMapFilter" class="mb-1">
        <v-card
          rounded
          :loading="loadingFilter"
        >
          <div>
            <v-btn
              variant="text"
              @click="showMapFilter = !showMapFilter"
            >
              <v-icon start class="vertical-align-top">
                {{ mdiFilter }}
              </v-icon>
              {{ $t('common.pages.find.crags.map.filter.btnTile') }}
            </v-btn>
            <v-btn
              v-if="haveCragFilter"
              variant="outlined"
              size="small"
              color="red"
              class="mr-1"
              @click="resetFilter('crag')"
            >
              <v-icon
                start
                size="small"
              >
                {{ mdiFilterOff }}
              </v-icon>
              {{ $t('actions.reset') }}
            </v-btn>
          </div>
          <div
            v-if="showMapFilter"
            class="pa-2"
          >
            <v-select
              v-model="cragFilter.climbing_style"
              variant="outlined"
              density="compact"
              hide-details
              :label="$t('common.pages.find.crags.map.filter.styleLabel')"
              class="mb-2"
              chips
              clearable
              :items="climbingStyles.filter((style) => style.crag === true)"
              item-title="text"
            >
              <template #chip="{ item, props }">
                <v-chip
                  size="small"
                  v-bind="props"
                >
                  <span
                    class="vertical-align-middle"
                    :class="`climbs-pastille ${item.value}`"
                  >
                    {{ item.text }}
                  </span>
                </v-chip>
              </template>
            </v-select>
            <v-row>
              <v-col
                cols="5"
                md="4"
                class="pr-0"
              >
                <v-select
                  v-model="cragFilter.altitudeSwitch"
                  variant="outlined"
                  hide-details
                  density="compact"
                  :label="$t('common.pages.find.crags.map.filter.upOrDow')"
                  :items="moreOrLess"
                  item-title="text"
                />
              </v-col>
              <v-col>
                <v-text-field
                  v-model="cragFilter.altitude"
                  variant="outlined"
                  hide-details
                  density="compact"
                  clearable
                  step="50"
                  type="number"
                  :label="$t('common.pages.find.crags.map.filter.elevation')"
                />
              </v-col>
            </v-row>
            <p class="mt-2">
              {{ $t('common.pages.find.crags.map.filter.orientation') }}
            </p>
            <v-row
              class="mt-0 mb-3"
              no-gutters
            >
              <v-col>
                <v-checkbox
                  v-model="cragFilter.orientations"
                  class="mt-0"
                  :label="$t('models.orientations.east')"
                  hide-details
                  value="east"
                />
              </v-col>
              <v-col>
                <v-checkbox
                  v-model="cragFilter.orientations"
                  class="mt-0"
                  :label="$t('models.orientations.north')"
                  hide-details
                  value="north"
                />
              </v-col>
              <v-col>
                <v-checkbox
                  v-model="cragFilter.orientations"
                  class="mt-0"
                  :label="$t('models.orientations.west')"
                  hide-details
                  value="west"
                />
              </v-col>
              <v-col>
                <v-checkbox
                  v-model="cragFilter.orientations"
                  class="mt-0"
                  :label="$t('models.orientations.south')"
                  hide-details
                  value="south"
                />
              </v-col>
            </v-row>
            <p class="mb-n1 pl-2">
              {{ gradeRangeLabel }}
            </p>
            <v-range-slider
              v-model="cragFilter.gradeRange"
              min="0"
              max="52"
              step="2"
              hide-details
              class="mb-2"
            />
            <div class="text-center">
              <v-btn
                icon
                variant="text"
                @click="showMapFilter = false"
              >
                <v-icon>
                  {{ mdiChevronUp }}
                </v-icon>
              </v-btn>
            </div>
          </div>
        </v-card>
      </div>

      <!-- GYM MAP FILTER -->
      <div v-if="gymMapFilter" class="mb-1">
        <v-card
          rounded
          :loading="loadingFilter"
        >
          <div>
            <v-btn
              variant="text"
              @click="showMapFilter = !showMapFilter"
            >
              <v-icon start class="vertical-align-top">
                {{ mdiFilter }}
              </v-icon>
              {{ $t('common.pages.find.gyms.map.filter.btnTile') }}
            </v-btn>
            <v-btn
              v-if="haveGymFilter"
              variant="outlined"
              size="small"
              color="red"
              class="mr-1"
              @click="resetFilter('gym')"
            >
              <v-icon
                start
                size="small"
              >
                {{ mdiFilterOff }}
              </v-icon>
              {{ $t('actions.reset') }}
            </v-btn>
          </div>
          <div
            v-if="showMapFilter"
            class="pa-2"
          >
            <v-select
              v-model="gymFilter.climbing_style"
              variant="outlined"
              density="compact"
              hide-details
              :label="$t('common.pages.find.gyms.map.filter.styleLabel')"
              class="mb-2"
              clearable
              :items="climbingStyles.filter((style) => style.gym === true)"
              item-title="text"
            />
            <v-select
              v-model="gymFilter.gym_type"
              variant="outlined"
              density="compact"
              hide-details
              :label="$t('common.pages.find.gyms.map.filter.gymType')"
              class="mb-2"
              clearable
              :items="gymTypes"
              item-title="text"
            />
            <v-checkbox
              v-model="gymFilter.with_guide_book"
              class="mt-0"
              :label="$t('common.pages.find.gyms.map.filter.withGuideBook')"
              hide-details
            />
            <div class="text-center">
              <v-btn
                icon
                variant="text"
                @click="showMapFilter = false"
              >
                <v-icon>
                  {{ mdiChevronUp }}
                </v-icon>
              </v-btn>
            </div>
          </div>
        </v-card>
      </div>

      <!-- MAGIC CARD -->
      <div v-if="magicCard">
        <small
          v-if="!magicPlace"
          class="d-block pl-1"
          style="color: black"
        >
          {{ $t('components.map.magicCard.clicForTool') }} ...
        </small>
        <v-card
          v-if="magicPlace"
          :loading="loadingMagicPlace"
          class="border"
        >
          <div v-if="!sunController">
            <v-list-item>
              <template #prepend>
                <div class="mr-4">
                  <v-icon>
                    {{ mdiAutoFix }}
                  </v-icon>
                </div>
              </template>
              <div class="py-1">
                <v-list-item-title>
                  {{ $t('components.map.magicCard.title') }}
                </v-list-item-title>
                <v-list-item-subtitle>
                  {{ magicPlace.lat.toFixed(6) }}, {{ magicPlace.lng.toFixed(6) }}
                </v-list-item-subtitle>
              </div>
              <template #append>
                <v-list-item-action>
                  <v-btn
                    icon
                    variant="text"
                    @click="closeMagicCard"
                  >
                    <v-icon>
                      {{ mdiClose }}
                    </v-icon>
                  </v-btn>
                </v-list-item-action>
              </template>
            </v-list-item>
            <v-card-text class="px-2 py-0">
              <p
                v-if="loadingMagicPlace"
                class="text-disabled text-center my-2"
              >
                {{ $t('components.map.magicCard.fetchData') }} ...
              </p>
              <div v-if="!loadingMagicPlace && showMagicActions">
                <p class="mx-2 mb-2">
                  {{ magicPlace.city }}, {{ magicPlace.address }}, {{ magicPlace.region }} <cite>({{ magicPlace.code_country }})</cite>
                </p>
                <v-row
                  no-gutters
                >
                  <v-col class="mr-1">
                    <v-sheet
                      rounded
                      class="activable-v-sheet pa-2 text-center border"
                      @click="openSunController"
                    >
                      <v-icon
                        color="#ffcc00"
                        size="30"
                      >
                        {{ mdiSunCompass }}
                      </v-icon>
                      <p class="mt-1 font-weight-bold">
                        {{ $t('components.map.magicCard.sun') }}
                      </p>
                    </v-sheet>
                  </v-col>
                  <v-col class="mx-1">
                    <v-menu>
                      <template #activator="{ props }">
                        <v-sheet
                          rounded
                          class="activable-v-sheet pa-2 text-center border"
                          v-bind="props"
                        >
                          <v-icon
                            color="primary"
                            size="30"
                          >
                            {{ mdiMagnifyPlusOutline }}
                          </v-icon>
                          <p class="mt-1 font-weight-bold">
                            {{ $t('actions.search') }}
                          </p>
                        </v-sheet>
                      </template>
                      <v-list>
                        <v-list-item
                          :to="`/crags/search${addQueryParams}`"
                        >
                          <template #prepend>
                            <v-icon>
                              {{ mdiTerrain }}
                            </v-icon>
                          </template>
                          <v-list-item-title>
                            {{ $t('common.pages.find.somethingElse.crag') }}
                          </v-list-item-title>
                        </v-list-item>
                        <v-list-item
                          :to="`/guide-book-papers/find${addQueryParams}`"
                        >
                          <template #prepend>
                            <v-icon>
                              {{ mdiBookshelf }}
                            </v-icon>
                          </template>
                          <v-list-item-title>
                            {{ $t('common.pages.find.somethingElse.guideBook') }}
                          </v-list-item-title>
                        </v-list-item>
                      </v-list>
                    </v-menu>
                  </v-col>
                  <v-col
                    v-if="$auth.loggedIn"
                    class="ml-1"
                  >
                    <v-menu>
                      <template #activator="{ props }">
                        <v-sheet
                          rounded
                          class="activable-v-sheet pa-2 text-center border"
                          v-bind="props"
                        >
                          <v-icon size="30">
                            {{ mdiPlus }}
                          </v-icon>
                          <p class="mt-1 font-weight-bold">
                            {{ $t('actions.add') }}
                          </p>
                        </v-sheet>
                      </template>
                      <v-list>
                        <v-list-item
                          :to="`/crags/new${addQueryParams}`"
                        >
                          <template #prepend>
                            <v-icon>
                              {{ mdiTerrain }}
                            </v-icon>
                          </template>
                          <v-list-item-title>
                            {{ $t('actions.addCrag') }}
                          </v-list-item-title>
                        </v-list-item>
                        <v-list-item
                          :to="`/gyms/new${addQueryParams}`"
                        >
                          <template #prepend>
                            <v-icon>
                              {{ mdiOfficeBuilding }}
                            </v-icon>
                          </template>
                          <v-list-item-title>
                            {{ $t('actions.addGym') }}
                          </v-list-item-title>
                        </v-list-item>
                      </v-list>
                    </v-menu>
                  </v-col>
                </v-row>
              </div>
            </v-card-text>
          </div>
          <div v-if="sunController">
            <v-list-item>
              <template #prepend>
                <div class="mr-4">
                  <v-icon>
                    {{ mdiSunCompass }}
                  </v-icon>
                </div>
              </template>
              <div class="py-1">
                <v-list-item-title>
                  {{ $t('components.map.magicCard.sunshineAt') }} :
                </v-list-item-title>
              </div>
              <template #append>
                <v-list-item-action>
                  <v-btn
                    icon
                    variant="text"
                    @click="closeSunController"
                  >
                    <v-icon>
                      {{ mdiClose }}
                    </v-icon>
                  </v-btn>
                </v-list-item-action>
              </template>
            </v-list-item>
            <v-card-text
              v-if="showMagicActions"
              class="px-2 py-0"
            >
              <v-row no-gutters>
                <v-col cols="9">
                  <v-sheet
                    rounded
                    class="border activable-v-sheet text-center pa-2 mr-1"
                    @click="timeModal = true; dateTimeModalType = 'date'"
                  >
                    {{ sunData.date.toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' }) }}
                  </v-sheet>
                </v-col>
                <v-col cols="3">
                  <v-sheet
                    rounded
                    class="border activable-v-sheet text-center pa-2 ml-1"
                    @click="timeModal = true; dateTimeModalType = 'time'"
                  >
                    {{ sunData.date.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }) }}
                  </v-sheet>
                </v-col>
              </v-row>
              <v-dialog
                v-model="timeModal"
                width="290"
              >
                <v-card>
                  <!-- Vuetify 4 : le modèle de v-date-picker est un objet Date (chaîne AAAA-MM-JJ en Vuetify 2) -->
                  <v-date-picker
                    v-if="dateTimeModalType === 'date'"
                    v-model="dateTimeModalDate"
                  />
                  <v-time-picker
                    v-if="dateTimeModalType === 'time'"
                    v-model="dateTimeModalTime"
                    format="24hr"
                  />
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                      variant="text"
                      @click="timeModal = false"
                    >
                      {{ $t('actions.close') }}
                    </v-btn>
                    <v-btn
                      elevation="0"
                      color="primary"
                      @click="selectDateTime"
                    >
                      {{ $t('actions.valid') }}
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-card-text>
          </div>
          <div
            class="text-center py-0 collapse-magic-card"
            @click="showMagicActions = !showMagicActions"
          >
            <v-icon :class="showMagicActions ? '' : '--animate-arrow'">
              {{ showMagicActions ? mdiChevronUp : mdiChevronDown }}
            </v-icon>
          </div>
        </v-card>
      </div>
    </div>

    <!-- SUN CONTROLLER -->
    <v-sheet
      v-if="magicCard && sunController"
      class="leaflet-sun-time-line pa-1 border-top"
    >
      <div class="slide-and-times-bar">
        <div class="times-bar">
          <div
            v-if="sunData.durations.beforeSunrise !== 0"
            style="background-color: #162d50"
            :style="`width: ${sunData.durations.beforeSunrise / 1440 * 100}%;`"
            title="Nuit"
          /><div
            v-if="sunData.durations.day !== 0"
            style="background-color: #ffcc00"
            :style="`width: ${sunData.durations.day / 1440 * 100}%;`"
            title="Jour"
          /><div
            v-if="sunData.durations.afterSunset !== 0"
            style="background-color: #162d50"
            :style="`width: ${sunData.durations.afterSunset / 1440 * 100}%;`"
            title="Nuit"
          />
        </div>
        <v-slider
          v-model="minute"
          class="hours-slide"
          color="rgba(255,255,255,0)"
          track-color="rgba(255,255,255,0)"
          thumb-color="white"
          :max="1440"
          :min="0"
          hide-details
        />
      </div>
    </v-sheet>

    <!-- MAP : carte Leaflet créée dans initMap -->
    <div
      ref="leafletMap"
      class="leaflet-map-container"
    />

    <!-- Contrôles déplacés dans la carte à sa création (voir addVueControl) -->
    <div class="d-none">
      <leaflet-layer-selector
        ref="leafletLayerSelector"
        v-model="layerIndex"
        :layers="layers"
      />
      <leaflet-localization-center
        ref="leafletLocalizationCenter"
        :set-map-view="setView"
      />
      <leaflet-legend ref="leafletLegend" />
    </div>
  </div>
</template>

<script>
import {
  mdiAutoFix,
  mdiTerrain,
  mdiOfficeBuilding,
  mdiPlus,
  mdiSunCompass,
  mdiMagnifyPlusOutline,
  mdiChevronUp,
  mdiChevronDown,
  mdiClose,
  mdiBookshelf,
  mdiArrowLeft,
  mdiFilter,
  mdiFilterOff
} from '@mdi/js'
import L from 'leaflet'
import 'leaflet-textpath/leaflet.textpath'
import 'leaflet.markercluster'
import 'leaflet/dist/leaflet.css'
import SunCalc from 'suncalc'
import { MapPopupHelpers } from '@/mixins/MapPopupHelpers'
import { MapMarkerHelpers } from '@/mixins/MapMarkerHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'
import LeafletLayerSelector from '@/components/maps/leafletControls/LeafletLayerSelector'
import LeafletLegend from '@/components/maps/leafletControls/LeafletLegend'
import LeafletLocalizationCenter from '~/components/maps/leafletControls/LeafletLocalizationCenter'
import OblykApi from '~/services/oblyk-api/OblykApi'
import OsmNominatim from '~/services/osm-nominatim'
import { AppEnv } from '~/services/app-env/AppEnv'
import { switchTileLayer, addVueControl, destroyMap } from '~/services/leaflet/LeafletHelpers'
import { mapStores } from 'pinia'
import { useGeolocationStore } from '~/stores/geolocation'
const leafletMapCragFilterKey = 'leafletMapCragFilter'
const leafletMapGymFilterKey = 'leafletMapGymFilter'
// Types de marqueurs dont le clic ouvre un aperçu (PreviewDialog) au lieu d'une popup, avec leur type d'aperçu
const PREVIEW_TYPES = {
  Crag: 'crag',
  Gym: 'gym',
  GuideBookPaper: 'guide_book_paper'
}

export default {
  name: 'LeafletMap',

  components: {
    LeafletLocalizationCenter,
    LeafletLegend,
    LeafletLayerSelector
  },
  mixins: [MapPopupHelpers, MapMarkerHelpers, PreviewDialogHelpers],

  props: {
    mapStyle: {
      type: String,
      default: null
    },
    geoJsons: {
      type: Object,
      default: null
    },
    trackLocation: {
      type: Boolean,
      default: true
    },
    zoomForce: {
      type: Number,
      default: null
    },
    latitudeForce: {
      type: [Number, String],
      default: null
    },
    longitudeForce: {
      type: [Number, String],
      default: null
    },
    scrollWheelZoom: {
      type: Boolean,
      default: true
    },
    clustered: {
      type: Boolean,
      default: true
    },
    circleProperties: {
      type: Object,
      default: null
    },
    showLocalization: {
      type: Boolean,
      default: true
    },
    localityUsers: {
      type: Array,
      default: null
    },
    magicCard: {
      type: Boolean,
      default: false
    },
    cragAddFetching: {
      type: Boolean,
      default: false
    },
    loadAddFeatures: {
      type: Boolean,
      default: null
    },
    cragMapFilter: {
      type: Boolean,
      default: false
    },
    gymMapFilter: {
      type: Boolean,
      default: false
    },
    filterCallback: {
      type: Function,
      default: null
    },
    options: {
      type: Object,
      required: false,
      default: () => {
        return {
          department: {
            clickable: true
          },
          openOnNewTab: false,
          rounded: false
        }
      }
    }
  },

  setup () {
    return {
      mdiAutoFix,
      mdiTerrain,
      mdiOfficeBuilding,
      mdiPlus,
      mdiSunCompass,
      mdiMagnifyPlusOutline,
      mdiChevronUp,
      mdiChevronDown,
      mdiClose,
      mdiBookshelf,
      mdiArrowLeft,
      mdiFilter,
      mdiFilterOff
    }
  },

  data () {
    return {
      showLayersSelector: false,
      layerIndex: 0,
      additionalGeoJson: { features: [] },
      sunnyRocksGeoJson: { features: [] },
      minZoomAdditionalGeoJson: 14,
      fetchCragIds: [],
      zoom: this.zoomForce || parseFloat(localStorage.getItem('map-zoom') || '10'),
      showMapFilter: false,
      clusteredMarker: this.clustered,
      timeToFilter: null,
      geoJsonOptions: {
        onEachFeature: this.onEachFeatureFunction(),
        pointToLayer: this.pointToLayerFunction()
      },
      cragFilter: {
        climbing_style: null,
        gradeRange: [0, 52],
        orientations: [],
        altitudeSwitch: null,
        altitude: null
      },
      gymFilter: {
        climbing_style: null,
        gym_type: null,
        with_guide_book: false
      },
      loadingFilter: false,
      climbingStyles: [
        { value: 'sport_climbing', text: this.$t('models.climbs.sport_climbing'), gym: true, crag: true },
        { value: 'bouldering', text: this.$t('models.climbs.bouldering'), gym: true, crag: true },
        { value: 'multi_pitch', text: this.$t('models.climbs.multi_pitch'), gym: false, crag: true },
        { value: 'trad_climbing', text: this.$t('models.climbs.trad_climbing'), gym: false, crag: true },
        { value: 'deep_water', text: this.$t('models.climbs.deep_water'), gym: false, crag: true },
        { value: 'via_ferrata', text: this.$t('models.climbs.via_ferrata'), gym: false, crag: true },
        { value: 'fun_climbing', text: this.$t('models.climbs.fun_climbing'), gym: true, crag: false }
      ],
      gymTypes: [
        { value: 'club', text: this.$t('models.gymTypes.club') },
        { value: 'private', text: this.$t('models.gymTypes.private') }
      ],
      moreOrLess: [
        { value: 'above', text: 'Au dessus de' },
        { value: 'below', text: 'En dessous de' }
      ],

      sunnyPartOfRocks: [],
      magicPlace: null,
      magicPlaceData: null,
      loadingMagicPlace: null,
      showMagicActions: true,
      sunController: false,
      minute: new Date().getHours() * 60 + new Date().getMinutes(),
      sunDate: new Date(),
      timeModal: false,

      dateTimeModalDate: new Date(),
      dateTimeModalTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateTimeModalType: 'date',

      gradeByValue: [
        '1a', '1a+', '1b', '1b+', '1c', '1c+',
        '2a', '2a+', '2b', '2b+', '2c', '2c+',
        '3a', '3a+', '3b', '3b+', '3c', '3c+',
        '4a', '4a+', '4b', '4b+', '4c', '4c+',
        '5a', '5a+', '5b', '5b+', '5c', '5c+',
        '6a', '6a+', '6b', '6b+', '6c', '6c+',
        '7a', '7a+', '7b', '7b+', '7c', '7c+',
        '8a', '8a+', '8b', '8b+', '8c', '8c+',
        '9a', '9a+', '9b', '9b+', '9c', '9c+'
      ]
    }
  },

  computed: {
    ...mapStores(useGeolocationStore),

    layer () {
      return this.layers[this.layerIndex]
    },

    IAmGeolocated () {
      return this.geolocationStore.IAmGeolocated
    },

    myLatLng () {
      return [this.geolocationStore.latitude, this.geolocationStore.longitude]
    },

    layers () {
      if (this.$auth.loggedIn) {
        return [
          {
            title: 'relief',
            name: 'Eseri Topo',
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
            attribution: '&copy; <a href="https://www.esrifrance.fr/">Esri</a> &copy; <a href="https://www.openstreetmap.org/about/">OpenStreetMap</a> contributors'
          },
          {
            title: 'reliefMapbox',
            name: 'Mapbox',
            url: `https://api.mapbox.com/styles/v1/${AppEnv.mapboxTerrainStyle}/tiles/256/{z}/{x}/{y}@2x?access_token=${AppEnv.mapboxToken}`,
            attribution: '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/about/">OpenStreetMap</a> contributors'
          },
          {
            title: 'satellite',
            name: 'Mapbox',
            url: `https://api.mapbox.com/styles/v1/${AppEnv.mapboxSatelliteStyle}/tiles/256/{z}/{x}/{y}@2x?access_token=${AppEnv.mapboxToken}`,
            attribution: '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/about/">OpenStreetMap</a> contributors'
          },
          {
            title: 'detailedRelief',
            name: 'CyclOSM',
            url: 'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
            attribution: '&copy; <a href="https://www.cyclosm.org">CyclOSM</a> &copy; <a href="https://www.openstreetmap.org/about/">OpenStreetMap</a> contributors'
          }
        ]
      } else {
        return [
          {
            title: 'relief',
            name: 'Eseri Topo',
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
            attribution: '&copy; <a href="https://www.esrifrance.fr/">Esri</a> &copy; <a href="https://www.openstreetmap.org/about/">OpenStreetMap</a> contributors'
          },
          {
            title: 'satellite',
            name: 'Eseri Satelite',
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            attribution: '&copy; <a href="https://www.esrifrance.fr/">Esri</a> &copy; <a href="https://www.openstreetmap.org/about/">OpenStreetMap</a> contributors'
          },
          {
            title: 'detailedRelief',
            name: 'CyclOSM',
            url: 'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
            attribution: '&copy; <a href="https://www.cyclosm.org">CyclOSM</a> &copy; <a href="https://www.openstreetmap.org/about/">OpenStreetMap</a> contributors'
          }
        ]
      }
    },

    addQueryParams () {
      if (this.magicPlace && !this.loadingMagicPlace) {
        return `?latitude=${this.magicPlace.lat}&longitude=${this.magicPlace.lng}&code_country=${this.magicPlace.code_country}&country=${this.magicPlace.country}&city=${this.magicPlace.city}&region=${this.magicPlace.region}&postal_code=${this.magicPlace.postal_code}&big_city=${this.magicPlace.big_city}&address=${this.magicPlace.address}`
      } else {
        return ''
      }
    },

    sunDateTime () {
      const hour = (this.minute / 60).toFixed(0)
      const minute = (((this.minute / 60) - hour) * 60).toFixed(0)
      return new Date(
        this.sunDate.getFullYear(),
        this.sunDate.getMonth(),
        this.sunDate.getDate(),
        hour,
        minute
      )
    },

    sunData () {
      if (this.magicPlace && this.sunController) {
        const lat = this.magicPlace.lat
        const lng = this.magicPlace.lng
        const date = this.sunDateTime
        const sunPosition = SunCalc.getPosition(date, lat, lng)
        const sunTimes = SunCalc.getTimes(date, lat, lng)
        const beforeSunriseMinutes = sunTimes.sunrise.getHours() * 60 + sunTimes.sunrise.getMinutes()
        const dayMinutes = sunTimes.sunset.getHours() * 60 + sunTimes.sunset.getMinutes() - beforeSunriseMinutes
        const afterSunsetMinutes = 1440 - (beforeSunriseMinutes + dayMinutes)
        return {
          alpha: sunPosition.azimuth * 180 / Math.PI,
          altitude: sunPosition.altitude,
          azimuth: sunPosition.azimuth,
          sunrise: sunTimes.sunrise,
          sunset: sunTimes.sunset,
          durations: {
            beforeSunrise: beforeSunriseMinutes,
            day: dayMinutes,
            afterSunset: afterSunsetMinutes
          },
          date
        }
      } else {
        return null
      }
    },

    sunLocation () {
      if (this.magicPlace && this.sunController) {
        const date = this.sunDateTime
        const zoom = this.map.getZoom()
        const sunPosition = SunCalc.getPosition(date, this.magicPlace.lat, this.magicPlace.lng)
        const hypotenuseLength = 100 / Math.pow(2, zoom - 1) // 1
        const xGap = Math.sin(sunPosition.azimuth) * hypotenuseLength
        const yGap = Math.cos(sunPosition.azimuth) * hypotenuseLength
        return {
          lat: this.magicPlace.lat - yGap,
          lng: this.magicPlace.lng - xGap
        }
      } else {
        return null
      }
    },

    sunTimes () {
      const sunTimes = SunCalc.getTimes(this.sunDate, this.magicPlace.lat, this.magicPlace.lng)
      const sunrise = sunTimes.sunrise
      const sunriseEnd = sunTimes.sunriseEnd
      const sunsetStart = sunTimes.sunsetStart
      const sunset = sunTimes.sunset
      return {
        sunrise: sunrise.getHours() * 60 + sunrise.getMinutes(),
        sunriseEnd: sunriseEnd.getHours() * 60 + sunriseEnd.getMinutes() + 10,
        sunsetStart: sunsetStart.getHours() * 60 + sunsetStart.getMinutes() - 10,
        sunset: sunset.getHours() * 60 + sunset.getMinutes()
      }
    },

    sunMarker () {
      if (this.minute > 0 && this.minute < this.sunTimes.sunrise) {
        return this.nightMarkerIcon
      } else if (this.minute >= this.sunTimes.sunrise && this.minute < this.sunTimes.sunriseEnd) {
        return this.sunriseMarkerIcon
      } else if (this.minute >= this.sunTimes.sunriseEnd && this.minute < this.sunTimes.sunsetStart) {
        return this.sunMarkerIcon
      } else if (this.minute >= this.sunTimes.sunsetStart && this.minute <= this.sunTimes.sunset) {
        return this.sunsetMarkerIcon
      } else {
        return this.nightMarkerIcon
      }
    },

    showSunRay () {
      return this.minute >= this.sunTimes.sunrise && this.minute <= this.sunTimes.sunset
    },

    gradeRangeLabel () {
      const min = this.cragFilter.gradeRange[0]
      const max = this.cragFilter.gradeRange[1]
      const object = this.cragFilter.climbing_style !== null ? this.$t(`models.climbs.${this.cragFilter.climbing_style}`).toLowerCase() : 'ligne'
      if (min === 0 && max === 52) {
        return this.$t('common.pages.find.crags.map.filter.whatDifficulty')
      } else if (min > 0 && max === 52) {
        return this.$t('common.pages.find.crags.map.filter.orMore', { type: object, grade: this.gradeByValue[min] })
      } else if (min === 0 && max < 52) {
        return this.$t('common.pages.find.crags.map.filter.orLess', { type: object, grade: this.gradeByValue[max] })
      } else {
        return this.$t('common.pages.find.crags.map.filter.around', { type: object, min: this.gradeByValue[min], max: this.gradeByValue[max] })
      }
    },

    haveCragFilter () {
      if (this.cragFilter.altitude !== null) { return true }
      if (this.cragFilter.climbing_style !== null) { return true }
      if (this.cragFilter.gradeRange[0] !== 0 || this.cragFilter.gradeRange[1] !== 52) { return true }
      if (this.cragFilter.orientations.length !== 0) { return true }
      return false
    },

    haveGymFilter () {
      if (this.gymFilter.climbing_style !== null) { return true }
      if (this.gymFilter.gym_type !== null) { return true }
      if (this.gymFilter.with_guide_book !== false) { return true }
      return false
    },

    // État des couches Leaflet suivi par les watchers (remplace le rendu conditionnel de vue2-leaflet)
    additionalGeoJsonToShow () {
      return this.zoom >= this.minZoomAdditionalGeoJson ? this.additionalGeoJson : null
    },

    myLocationLatLng () {
      return this.showLocalization && this.IAmGeolocated ? this.myLatLng : null
    },

    magicPlaceLatLng () {
      return this.magicPlace ? [this.magicPlace.lat, this.magicPlace.lng] : null
    },

    sunLayers () {
      if (!this.sunLocation) { return null }
      const sunLatLng = [this.sunLocation.lat, this.sunLocation.lng]
      return {
        latLng: sunLatLng,
        icon: this.sunMarker,
        ray: this.magicPlace && this.showSunRay ? [[this.magicPlace.lat, this.magicPlace.lng], sunLatLng] : null
      }
    },

    visibleSunnyParts () {
      return this.sunnyPartOfRocks.filter((sunnyPart) => {
        return this.sunData != null && ((!sunnyPart.useOr && (this.sunData.alpha >= sunnyPart.minAlpha && this.sunData.alpha <= sunnyPart.maxAlpha)) || (sunnyPart.useOr && (this.sunData.alpha <= sunnyPart.minAlpha || this.sunData.alpha >= sunnyPart.maxAlpha))) && this.minute >= this.sunTimes.sunrise && this.minute <= this.sunTimes.sunset
      })
    },

    additionalClass () {
      const addClasses = []
      if (this.mapStyle === 'indoor') {
        addClasses.push('cluster-indoor')
      }
      if (this.options.rounded) {
        addClasses.push('rounded-leaflet')
      }
      return addClasses.join(' ')
    }
  },

  watch: {
    minute () {
      const hour = Math.trunc(this.minute / 60)
      const minute = this.minute - hour * 60
      this.dateTimeModalTime = `${hour < 10 ? `0${hour}` : hour}:${minute < 10 ? `0${minute}` : minute}`
    },

    loadAddFeatures () {
      if (this.loadAddFeatures) {
        this.getBoundsFeatures()
      }
    },

    geoJsons () {
      this.renderGeoJsons()
      this.loadingFilter = false
    },

    clusteredMarker () {
      this.renderGeoJsons()
    },

    layer () {
      this.setTileLayer()
    },

    additionalGeoJsonToShow: {
      handler () {
        this.renderAdditionalGeoJson()
      },
      deep: true
    },

    circleProperties: {
      handler () {
        this.renderCircle()
      },
      deep: true
    },

    localityUsers: {
      handler () {
        this.renderLocalityUsers()
      },
      deep: true
    },

    myLocationLatLng () {
      this.renderMyLocation()
    },

    magicPlaceLatLng () {
      this.renderMagicPlace()
    },

    sunLayers () {
      this.renderSun()
    },

    visibleSunnyParts () {
      this.renderSunnyParts()
    },

    cragFilter: {
      handler () {
        this.submitCragFilter()
      },
      deep: true
    },

    gymFilter: {
      handler () {
        this.submitGymFilter()
      },
      deep: true
    }
  },

  created () {
    // Objets Leaflet volontairement hors de data() : ils doivent rester non réactifs
    this.map = null
    const markerIcon = (name, size) => L.icon({
      iconUrl: `/markers/${name}.png`, iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2]
    })
    this.myLocationIcon = markerIcon('i-am-here', 14)
    this.magicMarkerIcon = markerIcon('magic-marker', 14)
    this.sunMarkerIcon = markerIcon('sun-marker', 34)
    this.nightMarkerIcon = markerIcon('night-marker', 34)
    this.sunriseMarkerIcon = markerIcon('sunrise-marker', 34)
    this.sunsetMarkerIcon = markerIcon('sunset-marker', 34)
  },

  mounted () {
    this.initMap()
    if (this.filterCallback) {
      let callbackSend = false
      if (this.cragMapFilter && localStorage.getItem(leafletMapCragFilterKey)) {
        try {
          this.cragFilter = JSON.parse(localStorage.getItem(leafletMapCragFilterKey))
          callbackSend = true
        } catch {
          localStorage.removeItem(leafletMapCragFilterKey)
        }
      }
      if (this.gymMapFilter && localStorage.getItem(leafletMapGymFilterKey)) {
        try {
          this.gymFilter = JSON.parse(localStorage.getItem(leafletMapGymFilterKey))
          callbackSend = true
        } catch {
          localStorage.removeItem(leafletMapGymFilterKey)
        }
      }
      if (callbackSend === false) {
        this.filterCallback()
      }
    }
    this.$bus.on('fitMapOnGeoJsonBounds', () => {
      this.fitGeoJsonBounds()
    })
  },

  updated () {
    if (!this.map) { this.initMap() }
  },

  beforeUnmount () {
    this.$bus.off('fitMapOnGeoJsonBounds')
    destroyMap(this.map)
    this.map = null
  },

  beforeMount () {
    this.layerIndex = 0
  },

  methods: {
    initMap () {
      if (this.map || !this.$refs.leafletMap) { return }

      this.map = L.map(this.$refs.leafletMap, {
        center: [
          this.latitudeForce || parseFloat(localStorage.getItem('map-latitude') || '45'),
          this.longitudeForce || parseFloat(localStorage.getItem('map-longitude') || '4.5')
        ],
        zoom: this.zoom,
        zoomControl: false,
        worldCopyJump: true,
        scrollWheelZoom: this.scrollWheelZoom
      })
      this.map.on({
        click: this.onClickMap,
        move: this.onMoveMap,
        moveend: this.getBoundsFeatures,
        zoom: this.onZoomMap
      })

      L.control.zoom({ position: 'topright' }).addTo(this.map)
      addVueControl(this.map, this.$refs.leafletLayerSelector.$el, 'topright')
      addVueControl(this.map, this.$refs.leafletLocalizationCenter.$el, 'topright')
      addVueControl(this.map, this.$refs.leafletLegend.$el, 'bottomright')

      this.tileLayer = null
      this.mainGeoJsonLayer = null
      this.clusterGroup = null
      this.additionalGeoJsonLayer = null
      this.circleLayer = null
      this.localityUsersLayer = L.layerGroup()
      this.myLocationMarker = null
      this.magicPlaceMarker = null
      this.sunMarkerLayer = null
      this.sunRayLayer = null
      this.sunnyPartsLayer = L.layerGroup()

      // Même ordre d'ajout que l'ancien template
      this.setTileLayer()
      this.renderGeoJsons()
      this.renderAdditionalGeoJson()
      this.renderCircle()
      this.localityUsersLayer.addTo(this.map)
      this.renderLocalityUsers()
      this.renderMyLocation()
      this.renderMagicPlace()
      this.renderSun()
      this.sunnyPartsLayer.addTo(this.map)
      this.renderSunnyParts()
    },

    setTileLayer () {
      if (!this.map) { return }
      this.tileLayer = switchTileLayer(this.map, this.tileLayer, this.layer, { maxZoom: 20 })
    },

    // GeoJSON principal, regroupé (markercluster) ou non : recréé à chaque nouveau geoJsons
    renderGeoJsons () {
      if (!this.map) { return }

      if (this.mainGeoJsonLayer) {
        (this.clusterGroup || this.map).removeLayer(this.mainGeoJsonLayer)
        this.mainGeoJsonLayer = null
      }
      if (this.clusterGroup && !this.clusteredMarker) {
        this.map.removeLayer(this.clusterGroup)
        this.clusterGroup = null
      }
      if (!this.clusterGroup && this.clusteredMarker) {
        this.clusterGroup = L.markerClusterGroup({ disableClusteringAtZoom: 11, showCoverageOnHover: false }).addTo(this.map)
      }

      this.mainGeoJsonLayer = L.geoJSON(this.geoJsons, this.geoJsonOptions)
      if (this.clusterGroup) {
        this.clusterGroup.addLayer(this.mainGeoJsonLayer)
      } else {
        this.mainGeoJsonLayer.addTo(this.map)
      }
    },

    renderAdditionalGeoJson () {
      if (!this.map) { return }

      if (this.additionalGeoJsonLayer) {
        this.map.removeLayer(this.additionalGeoJsonLayer)
        this.additionalGeoJsonLayer = null
      }
      if (this.additionalGeoJsonToShow) {
        this.additionalGeoJsonLayer = L.geoJSON(this.additionalGeoJsonToShow, this.geoJsonOptions).addTo(this.map)
      }
    },

    renderCircle () {
      if (!this.map) { return }

      if (this.circleLayer) {
        this.map.removeLayer(this.circleLayer)
        this.circleLayer = null
      }
      const circle = this.circleProperties
      if (circle) {
        this.circleLayer = L.circle(circle.center, {
          radius: circle.radius,
          color: circle.color || 'blue',
          dashArray: circle.dashArray.toString() || null,
          fill: circle.fill || false,
          fillColor: circle.fillColor || 'blue',
          fillOpacity: circle.fillOpacity || 0.2,
          weight: circle.weight || 3
        }).addTo(this.map)
      }
    },

    renderLocalityUsers () {
      if (!this.map) { return }

      this.localityUsersLayer.clearLayers()
      for (const localityUser of this.localityUsers || []) {
        L.circle([localityUser.locality.latitude, localityUser.locality.longitude], {
          radius: localityUser.radius * 1000,
          color: 'rgb(49, 153, 78)',
          fill: false,
          interactive: false,
          weight: 1
        }).addTo(this.localityUsersLayer)
      }
    },

    renderMyLocation () {
      if (!this.map) { return }

      const latLng = this.myLocationLatLng
      if (!latLng) {
        this.myLocationMarker?.remove()
        this.myLocationMarker = null
      } else if (this.myLocationMarker) {
        this.myLocationMarker.setLatLng(latLng)
      } else {
        this.myLocationMarker = L.marker(latLng, { icon: this.myLocationIcon })
          .bindTooltip(this.$t('components.localization.IAmHere'))
          .addTo(this.map)
      }
    },

    renderMagicPlace () {
      if (!this.map) { return }

      const latLng = this.magicPlaceLatLng
      if (!latLng) {
        this.magicPlaceMarker?.remove()
        this.magicPlaceMarker = null
      } else if (this.magicPlaceMarker) {
        this.magicPlaceMarker.setLatLng(latLng)
      } else {
        this.magicPlaceMarker = L.marker(latLng, { icon: this.magicMarkerIcon }).addTo(this.map)
      }
    },

    renderSun () {
      if (!this.map) { return }

      const sun = this.sunLayers
      if (!sun) {
        this.sunMarkerLayer?.remove()
        this.sunMarkerLayer = null
      } else if (this.sunMarkerLayer) {
        this.sunMarkerLayer.setLatLng(sun.latLng)
        if (this.sunMarkerLayer.options.icon !== sun.icon) {
          this.sunMarkerLayer.setIcon(sun.icon)
        }
      } else {
        this.sunMarkerLayer = L.marker(sun.latLng, { icon: sun.icon }).addTo(this.map)
      }

      if (!sun?.ray) {
        this.sunRayLayer?.remove()
        this.sunRayLayer = null
      } else if (this.sunRayLayer) {
        this.sunRayLayer.setLatLngs(sun.ray)
      } else {
        this.sunRayLayer = L.polyline(sun.ray, { color: '#ffcc00', weight: 5, dashArray: [10, 10] }).addTo(this.map)
      }
    },

    renderSunnyParts () {
      if (!this.map) { return }

      this.sunnyPartsLayer.clearLayers()
      for (const sunnyPart of this.visibleSunnyParts) {
        L.polyline(sunnyPart.latLngs, { color: '#ffcc00', weight: 5 }).addTo(this.sunnyPartsLayer)
      }
    },

    pointToLayerFunction () {
      return (feature, latLng) => {
        if (feature.properties.icon === 'locality') {
          return L.marker(latLng, { icon: L.divIcon(this.localityMarker(feature.properties)) })
        } else if (feature.properties.icon === 'guide-book-paper') {
          return L.marker(latLng, { icon: L.divIcon(this.guideBookPaperMarker(feature.properties)) })
        } else if (feature.properties.icon === 'gym-marker') {
          return L.marker(latLng, { icon: L.divIcon(this.gymMarker(feature.properties)) })
        } else {
          return L.marker(latLng, { icon: L.icon(this.markers[feature.properties.icon]) })
        }
      }
    },

    onEachFeatureFunction () {
      return (feature, layer) => {
        if (feature.properties.type === 'RockBar') {
          layer.options.bubblingMouseEvents = false
          layer.options.color = '#212121'
          layer.options.weight = 7
          layer.setText('• ', { repeat: true, offset: 12, attributes: { fill: '#212121' }, below: true })
        }
        if (feature.properties.type === 'Approach') {
          layer.options.bubblingMouseEvents = false
          layer.options.color = '#795548'
          layer.options.dashArray = [10, 10]
          layer.options.weight = 6
        }
        if (feature.properties.type === 'CragToGuideBook') {
          layer.options.bubblingMouseEvents = false
          layer.options.color = '#311b92'
          layer.options.dashArray = [3, 6]
          layer.options.weight = 2
        }
        if (feature.properties.type === 'Department') {
          layer.options.color = 'rgb(234, 141, 125)'
          layer.options.weight = 2
          if (this.options.department.clickable) {
            layer.options.fillColor = 'rgb(255, 255, 255)'
            layer.on('click', () => {
              this.$router.push(`/escalade-en/${feature.properties.country_slug_name}/${feature.properties.department_number}/${feature.properties.slug_name}`)
            })
          } else {
            layer.options.fill = false
            layer.options.interactive = false
          }
        } else if (feature.properties.type === 'Locality') {
          layer.on('click', () => {
            this.$router.push({ path: this.$route.path, query: { locality: feature.properties.id } })
          })
        } else if (PREVIEW_TYPES[feature.properties.type] && !this.options?.openOnNewTab) {
          // Falaise, salle ou topo : ouverture de l'aperçu (sauf cartes embarquées, sans PreviewDialog dans leur layout)
          layer.on('click', () => {
            this.openPreviewDialog(PREVIEW_TYPES[feature.properties.type], feature.properties.id)
            // Topo : tracé des lignes vers ses sites, comme avec la popup
            if (feature.properties.type === 'GuideBookPaper') {
              this.buildGuideBookCragsGeoJson({ id: feature.properties.id }, layer)
            }
          })
        } else {
          layer.on('click', () => { this.buildPopup(layer, feature.properties) })
        }
      }
    },

    onClickMap (event) {
      if (this.magicCard) {
        this.magicPlace = { lat: event.latlng.lat, lng: event.latlng.lng }
        this.showMagicActions = true
        this.addressDetail()
      }
      this.hideOpensControl()
    },

    onMoveMap () {
      this.zoom = this.map.getZoom()
      this.savePosition()
    },

    onZoomMap () {
      this.saveZoom()
    },

    hideOpensControl () {
      this.$refs.leafletLayerSelector.hideLeafletMapLayerSelector()
      this.$refs.leafletLegend.hideLeafletMapLegend()
    },

    openSunController () {
      this.goToPlace(
        this.magicPlace,
        this.map.getZoom()
      )
      this.sunController = true
    },

    closeSunController () {
      this.sunController = false
      this.showMagicActions = true
      this.addressDetail()
    },

    closeMagicCard () {
      this.magicPlace = null
      this.magicPlaceData = null
      this.loadingMagicPlace = null
      this.showMagicActions = true
      this.sunController = false
    },

    selectDateTime () {
      if (this.dateTimeModalType === 'date') {
        this.sunDate = new Date(this.dateTimeModalDate)
      } else {
        const newTime = new Date(`${this.sunDate.toISOString().substring(0, 10)} ${this.dateTimeModalTime}`)
        this.minute = newTime.getHours() * 60 + newTime.getMinutes()
      }
      this.timeModal = false
    },

    savePosition () {
      if (!this.trackLocation) { return }

      const center = this.map.getCenter()
      localStorage.setItem('map-latitude', center.lat)
      localStorage.setItem('map-longitude', center.lng)
    },

    saveZoom () {
      if (!this.trackLocation) { return }

      const zoom = this.map.getZoom()
      localStorage.setItem('map-zoom', zoom)
    },

    fitGeoJsonBounds () {
      const bounds = L.geoJson(this.geoJsons).getBounds()
      this.map.fitBounds(bounds)
    },

    setView (options) {
      this.map.setView([options.latitude, options.longitude], options.zoom)
    },

    buildPopup (marker, properties) {
      marker.unbindPopup()
      marker.bindPopup(`<div><p class="text-center pa-3 mb-0 mt-0">${this.$t('common.loading')}</p></div>`)
      marker.togglePopup()
      this
        .getData(properties)
        .then((resp) => {
          marker.setPopupContent(this.getHtmlPopup(properties.type, resp))
          if (properties.type === 'GuideBookPaper') {
            this.buildGuideBookCragsGeoJson(resp, marker)
          }
        })
    },

    buildGuideBookCragsGeoJson (data, marker) {
      this.additionalGeoJson = { features: [] }
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/guide_book_papers/${data.id}/geo_json`, {
          minimalistic: true
        })
        .then((resp) => {
          const features = structuredClone(resp.data.features)
          for (const feature of resp.data.features) {
            if (feature.properties.type !== 'Crag') { continue }
            features.push({
              type: 'Feature',
              properties: {
                type: 'CragToGuideBook'
              },
              geometry: {
                type: 'LineString',
                coordinates: [
                  [feature.geometry.coordinates[0], feature.geometry.coordinates[1]],
                  [marker._latlng.lng, marker._latlng.lat]
                ]
              }
            })
          }
          this.additionalGeoJson = { features }
        })
      this.minZoomAdditionalGeoJson = 1
    },

    getBoundsFeatures () {
      const zoom = this.map.getZoom()
      if (zoom < 14 || !this.cragAddFetching) { return false }

      const bounds = this.map.getBounds()
      const cragsIds = []
      this.map.eachLayer(function (layer) {
        if (layer instanceof L.Marker) {
          if (bounds.contains(layer.getLatLng())) {
            if (layer.feature?.properties?.type === 'Crag') {
              cragsIds.push(layer.feature.properties.id)
            }
          }
        }
      })
      this.getAdditionalFeatures(cragsIds)
    },

    getData (properties) {
      let promise = null

      // Select right api service
      if (properties.type === 'Crag') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/public/crags/${properties.id}`)
      } else if (properties.type === 'Gym') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/gyms/${properties.id}`)
      } else if (properties.type === 'CragSector') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/public/crag_sectors/${properties.id}`)
      } else if (properties.type === 'RockBar') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/public/crags/${properties.crag_id}/rock_bars/${properties.id}`)
      } else if (properties.type === 'GuideBookPaper') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/public/guide_book_papers/${properties.id}`)
      } else if (properties.type === 'PlaceOfSale') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/public/guide_book_papers/${properties.guide_book_paper_id}/place_of_sales/${properties.id}`)
      } else if (properties.type === 'Park') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/public/crags/${properties.crag_id}/parks/${properties.id}`)
      } else if (properties.type === 'Approach') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/public/crags/${properties.crag_id}/approaches/${properties.id}`)
      } else if (properties.type === 'PartnerUser') {
        promise = new OblykApi(this.$axios, this.$auth).get(`/users/${properties.uuid}`)
      } else {
        return false
      }

      // Get data
      return new Promise((resolve, reject) => {
        promise
          .then((resp) => {
            resolve(resp.data)
          })
          .catch((err) => {
            reject(err)
          })
      })
    },

    getAdditionalFeatures (cragIds) {
      const unFetchCragIds = cragIds.filter(cragId => !this.fetchCragIds.includes(cragId))
      this.fetchCragIds = this.fetchCragIds.concat(unFetchCragIds)
      if (unFetchCragIds.length === 0) { return false }

      new OblykApi(this.$axios, this.$auth)
        .get('/public/crags/additional_geo_json_features', {
          ids: unFetchCragIds
        })
        .then((resp) => {
          this.additionalGeoJson.features = this.additionalGeoJson.features.concat(resp.data.features)
          this.createSunnyRockPart()
        })
    },

    createSunnyRockPart () {
      this.sunnyPartOfRocks = []
      for (const feature of this.additionalGeoJson.features) {
        if (feature.properties?.type === 'RockBar') {
          // Donnée réactive (Proxy en Vue 3) : structuredClone refuse un Proxy, on copie l'objet d'origine
          const coordinates = structuredClone(toRaw(feature.geometry.coordinates))
          for (let i = 0; i < coordinates.length - 1; i++) {
            const latDiff = coordinates[i][1] - coordinates[i + 1][1]
            const lngDiff = coordinates[i + 1][0] - coordinates[i][0]
            const alpha = Math.atan(latDiff / lngDiff) * (180 / Math.PI)
            const minAlpha = -90 + alpha
            const maxAlpha = 90 + alpha
            const useOr = (latDiff > 0 && lngDiff < 0 && alpha < 0) || (latDiff < 0 && lngDiff < 0 && alpha > 0)

            this.sunnyPartOfRocks.push(
              {
                useOr,
                minAlpha,
                maxAlpha,
                latLngs: [
                  [
                    coordinates[i][1],
                    coordinates[i][0]
                  ],
                  [
                    coordinates[i + 1][1],
                    coordinates[i + 1][0]
                  ]
                ]
              }
            )
          }
        }
      }
    },

    goToPlace (place, zoom = 15) {
      this.map.setView(
        [place.lat, place.lng],
        zoom,
        {
          animate: true
        }
      )
    },

    addressDetail () {
      if (this.sunController) { return false }

      this.loadingMagicPlace = true
      new OsmNominatim()
        .reverseGeocoding(this.magicPlace.lat, this.magicPlace.lng)
        .then((resp) => {
          const address = resp.data.address
          const cityAddress = (address.house_number) ? `${address.house_number}, ${address.road}` : address.road

          this.magicPlace.city = address.city || address.town || address.village
          this.magicPlace.big_city = address.municipality
          this.magicPlace.country = address.country
          this.magicPlace.code_country = address.country_code
          this.magicPlace.postal_code = address.postcode
          this.magicPlace.region = address.county || address.state
          this.magicPlace.address = cityAddress
        })
        .finally(() => {
          this.loadingMagicPlace = false
        })
    },

    submitCragFilter () {
      clearTimeout(this.timeToFilter)
      this.loadingFilter = true
      this.timeToFilter = setTimeout(() => {
        this.filterCallback(this.cragFilter)
        this.clusteredMarker = !this.haveCragFilter
        localStorage.setItem(leafletMapCragFilterKey, JSON.stringify(this.cragFilter))
      }, 800)
    },

    submitGymFilter () {
      clearTimeout(this.timeToFilter)
      this.loadingFilter = true
      this.timeToFilter = setTimeout(() => {
        this.filterCallback(this.gymFilter)
        localStorage.setItem(leafletMapGymFilterKey, JSON.stringify(this.gymFilter))
      }, 800)
    },

    resetFilter (filterType) {
      if (filterType === 'crag') {
        this.cragFilter.altitude = null
        this.cragFilter.climbing_style = null
        this.cragFilter.gradeRange = [0, 52]
        this.cragFilter.orientations = []
      }

      if (filterType === 'gym') {
        this.gymFilter.climbing_style = null
        this.gymFilter.gym_type = null
        this.gymFilter.with_guide_book = false
      }

      this.showMapFilter = false
    }
  }
}
</script>

<style lang="scss">
@import "assets/leaflet-marker-cluster";
.leaflet-map {
  height: 100%;
  width: 100%;
  position: relative;
  .leaflet-map-container {
    height: 100%;
    width: 100%;
  }
  &.rounded-leaflet {
    .leaflet-container {
      border-radius: 15px;
    }
  }
  .leaflet-sun-time-line {
    position: absolute;
    bottom: 7px;
    left: calc((100% - 500px) / 2);
    border-radius: 10px;
    z-index: 7;
    width: 500px;
  }
  .slide-and-times-bar {
    position: relative;
    .times-bar {
      position: absolute;
      width: calc(100% - 14px);
      top: 6px;
      left: 0;
      margin-right: 7px;
      margin-left: 7px;
      div {
        height: 15px;
        display: inline-block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        &:first-child { border-radius: 4px 0 0 4px; }
        &:last-child { border-radius: 0 4px 4px 0; }
      }
    }
  }
  .leaflet-map-search-card {
    max-width: calc(100vw - 50px);
    z-index: 7;
    position: absolute;
    top: 5px;
    left: 5px;
    .leaflet-search-in-map {
      .v-field {
        border-style: solid;
        border-width: 1px;
        box-shadow: none !important;
      }
    }
    .collapse-magic-card {
      transition: background-color 0.3s;
      cursor: pointer;
      .--animate-arrow {
        animation-name: open-magic-card-animation;
        animation-duration: 1s;
        animation-timing-function: linear;
        animation-delay: 0s;
        animation-iteration-count: infinite;
        animation-direction: normal;
        animation-play-state: running;
      }
    }
  }
  &.cluster-indoor {
    .marker-cluster {
      &.marker-cluster-small {
        background-color: rgba(116, 58, 213, 0.5);
        div { background-color: rgba(116, 58, 213, 0.5); }
      }
      &.marker-cluster-medium {
        background-color: rgb(164, 58, 185, 0.5);
        div { background-color: rgb(164, 58, 185, 0.5); }
      }
      &.marker-cluster-large {
        background-color: rgb(213, 58, 157, 0.5);
        div { background-color: rgb(213, 58, 157, 0.5); }
      }
    }
  }
}
.leaflet-marker-icon[src="/markers/i-am-here.png"] {
  animation: i-am-here-pulse-animation 2s infinite;
  border-radius: 10px;
  box-shadow: 0 0 1px 1px rgba(42, 127, 255, 1);
  z-index: 500 !important;
}
.leaflet-marker-icon[src="/markers/magic-marker.png"] {
  animation: magic-pulse-animation 2s infinite;
  border-radius: 10px;
  box-shadow: 0 0 1px 1px rgb(0, 0, 0);
  z-index: 500 !important;
}
.leaflet-popup {
  .map-popup-cover {
    background-color: rgb(240, 240, 240);
    border-radius: 16px 16px 0 0;
    background-position: center;
    background-repeat: no-repeat;
    background-size: cover;
    width: 300px;
    height: 150px;
  }
  .map-guide-book-paper-cover {
    max-width: 140px;
    object-fit: contain;
    background-position: center center;
    border-radius: 10px;
  }
  .map-guide-book-paper-title {
    padding: 5px 8px 0 8px;
    font-weight: bold;
    font-size: 1.4em;
    margin-top: -3px;
    margin-right: 20px;
    margin-bottom: 5px;
  }
  .map-popup-information-table {
    width: 300px;
    color: black;
    th {
      width: 10px;
      text-align: right;
      white-space: nowrap;
      padding-right: 5px;
      padding-left: 5px;
    }
    .gym-map-title {
      font-weight: bold;
      padding: 10px;
      font-size: 1.2em;
    }
    cite {
      color: #808080;
    }
  }
  .map-popup-link-area {
    text-align: right;
    margin-top: 5px;
    padding: 7px 10px 7px 7px;
    border-top-style: solid;
    border-top-color: rgb(230,230,230);
    border-width: 1px;
    button {
      color: white;
      background-color: black;
      border-radius: 30px;
      padding: 5px 10px;
      font-weight: bold;
      text-transform: uppercase;
      text-decoration: none;
    }
  }

  .leaflet-popup-content-wrapper {
    border-radius: 16px;
    padding: 0;
  }

  .leaflet-popup-content {
    margin: 0;
  }

  .map-popup-cover {
    width: 100%;
    position: relative;
    .user-map-popup-name-and-avatar {
      position: absolute;
      bottom: 0;
      width: 300px;
      padding-left: 5px;
      padding-bottom: 5px;
      .user-map-popup-avatar {
        height: 70px;
        width: 70px;
        border-radius: 50%;
        object-fit: cover;
      }
      .user-map-popup-name {
        margin-left: 5px;
        display: inline-block;
        color: white;
        padding: 5px 10px;
        border-radius: 3px;
        margin-top: 10px;
        vertical-align: top;
        background-color: rgba(0,0,0,0.8);
      }
    }
  }
  .map-popup-information-table {
    .map-popup-information-bio {
      padding-right: 8px;
      padding-left: 8px;
    }
  }
  .user-map-popup-last-activity-at {
    text-align: right;
    margin: 0 !important;
    padding-right: 8px;
  }
}
.user-partner-map-marker {
  .user-partner-map-marker-avatar {
    height: 30px;
    width: 30px;
    border-radius: 50%;
    object-fit: cover;
  }
  .user-partner-map-marker-caret {
    display: block;
    margin-left: auto;
    margin-right: auto;
    margin-top: -5px;
    height: 10px;
  }
}
.leaflet-container .leaflet-marker-pane {
  .guide-book-paper-marker {
    max-width: 60px;
    max-height: 60px;
    text-align: center;
    img {
      max-width: 60px !important;
      max-height: 60px !important;
      object-fit: contain;
      background-position: center center;
      border-radius: 5px;
    }
  }
  .gym-marker {
    width: 38px;
    height: 44px;
  }
}
.leaflet-container a.leaflet-popup-close-button {
  padding-top: 0;
  padding-right: 0;
  padding-left: 0;
  text-align: center;
  width: 26px;
  height: 26px;
  background-color: white !important;
  border-radius: 50%;
  color: black;
  margin-top: 3px;
  margin-right: 4px;
}
.leaflet-customer-control {
  background-color: white;
  padding: 10px;
  color: black;
  .v-input {
    margin-top: 0;
    padding-top: 0;
  }
}
.v-theme--light {
  .leaflet-map-search-card {
    .leaflet-search-in-map {
      .v-field {
        border-color: rgb(230, 230, 230);
      }
    }
    .collapse-magic-card {
      &:hover {
        background-color: rgba(0, 0, 0, 0.1);
      }
    }
  }
}
.v-theme--dark {
  .leaflet-map-search-card {
    .leaflet-search-in-map {
      .v-field {
        border-color: rgb(50, 50, 50);
      }
    }
    .collapse-magic-card {
      &:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }
    }
  }
}
@keyframes i-am-here-pulse-animation {
  0% {
    box-shadow: 0 0 0 0 rgba(42, 127, 255, 0.4);
  }
  100% {
    box-shadow: 0 0 0 20px rgba(42, 127, 255, 0);
  }
}
@keyframes magic-pulse-animation {
  0% {
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.4);
  }
  100% {
    box-shadow: 0 0 0 20px rgba(49, 153, 78, 0);
  }
}
@keyframes open-magic-card-animation {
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
@media only screen and (max-width: 600px) {
  .leaflet-map .leaflet-sun-time-line {
    bottom: 1px;
    left: 0;
    border-radius: 1px;
    width: 100%;
  }
}
</style>
