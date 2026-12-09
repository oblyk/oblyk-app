<template>
  <div
    style="height: 100%"
    class="spray-wall-map-editor"
    :class="editingMode || addingMode ? '--editing' : '--interactive'"
  >
    <!-- MAP -->
    <div
      class="leaflet-spray-wall-container"
      :class="sprayWallContainerClasses"
    >
      <!-- Carte Leaflet créée dans initMap (image du mur et polygones des prises) -->
      <div
        ref="pictureMapContainer"
        style="height: 100%; width: 100%"
      />

      <!-- Pipelines overlay -->
      <v-fade-transition>
        <div
          v-if="runningPipelines.length > 0"
          class="pipeline-overlay d-flex flex-column justify-center"
        >
          <div class="text-center">
            <animate-oblyk-logo color="rgb(255, 255, 255)" animate />
            <div class="text-white font-weight-medium">
              {{ $t('components.sprayWallPipeline.detectingHolds') }}
            </div>
          </div>
        </div>
      </v-fade-transition>
    </div>

    <!-- TOOL BOX RIGHT SIDE -->
    <div class="spray-wall-editor-toolbar --left-side">
      <!-- SPRAY WALL TITLE -->
      <v-card
        class="d-flex align-center pl-1 pr-2 mb-1"
        :loading="savingHold"
      >
        <v-btn
          :to="`${gym.app_paths.admin}/spray-walls/${sprayWall.id}`"
          icon
          variant="text"
        >
          <v-icon color="primary">
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>
        <div class="mx-2 py-1">
          <div class="font-weight-bold">
            {{ $t('components.sprayWall.studio') }}
          </div>
          <div class="mt-n1 text-disabled">
            {{ $t('common.holdsCount', { count: sprayWallHolds.length }, sprayWallHolds.length) }}
          </div>
        </div>
      </v-card>

      <!-- NO PIPELINE AND NO HOLDS -->
      <v-card
        v-if="sprayWallHolds.length === 0 && runningPipelines.length === 0"
        class="pa-1"
      >
        <v-btn
          color="deep-purple-accent-3"
          style="background-color: rgba(104, 35, 255, 0.08)"
          elevation="0"
          variant="outlined"
          @click="$refs.sprayWallEditorPipelineDialog.togglePipelineDialog()"
        >
          <v-icon start>
            {{ mdiCreation }}
          </v-icon>
          {{ $t('actions.detectHolds') }}
        </v-btn>
      </v-card>

      <!-- PIPELINE RUNNING -->
      <v-card
        v-if="runningPipelines.length > 0"
        rounded="sm"
        class="pa-1"
      >
        <spray-wall-pipeline-card
          v-for="(pipeline, pipelineIndex) in runningPipelines"
          :key="`pipeline-index-${pipelineIndex}`"
          :spray-wall="sprayWall"
          :spray-wall-pipeline="pipeline"
        />
      </v-card>

      <!-- TOOLS -->
      <v-card
        v-if="runningPipelines.length === 0 && selectedHold === null"
        class="pa-1 mt-1 text-center"
      >
        <v-btn
          :active="addingMode"
          variant="text"
          elevation="0"
          block
          :color="addingMode ? 'deep-purple-accent-3' : null"
          @click="addHold"
        >
          <v-icon start>
            {{ oblykAddHold }}
          </v-icon>
          {{ $t('actions.addHold') }}
        </v-btn>
        <small v-if="addingMode" class="text-disabled">
          {{ $t('components.sprayWallRoute.clickAroundHold') }}
        </small>
      </v-card>

      <!-- SELECTED HOLD -->
      <v-card
        v-if="selectedHold"
        class="border pl-2 py-1 mt-1 pr-1 d-flex align-center"
      >
        <div
          style="height: 43px; width: 43px; border-radius: 0"
          class="d-flex flex-column justify-center"
        >
          <spray-wall-hold-svg :hold="selectedHold" :padding="0.04" />
        </div>
        <v-spacer />
        <v-btn
          icon
          variant="text"
          :color="selectedHold.hidden_hold ? 'deep-purple-accent-3' : null"
          :loading="togglingHiddenHold"
          :title="$t(selectedHold.hidden_hold ? 'components.sprayWall.unmarkAsHiddenHold' : 'components.sprayWall.markAsHiddenHold')"
          @click="toggleHiddenHold"
        >
          <v-icon size="20">
            {{ oblykHiddenHold }}
          </v-icon>
        </v-btn>
        <v-btn
          :active="editingMode"
          :color="editingMode ? 'deep-purple-accent-3' : null"
          class="ml-2"
          icon
          variant="text"
          :title="$t('components.sprayWall.editHold')"
          @click="editHold"
        >
          <v-icon size="20">
            {{ mdiVectorPolygon }}
          </v-icon>
        </v-btn>
        <v-btn
          v-if="selectedHold.active"
          icon
          variant="text"
          :loading="deletingHold"
          :title="$t(selectedHold.spray_wall_route_holds_count === 0 ? 'components.sprayWall.deleteHold' : 'components.sprayWall.deactivateHold')"
          @click="deleteHold"
        >
          <v-icon size="20" color="red">
            {{ selectedHold.spray_wall_route_holds_count === 0 ? mdiTrashCan : mdiCancel }}
          </v-icon>
        </v-btn>
        <v-btn
          v-if="!selectedHold.active"
          icon
          variant="text"
          :title="$t('components.sprayWall.reactivateHold')"
          :loading="activatingHold"
          @click="activateHold"
        >
          <v-icon size="20" color="red">
            {{ mdiChevronUpCircleOutline }}
          </v-icon>
        </v-btn>
        <v-btn
          icon
          variant="text"
          :title="$t('actions.cancel')"
          @click="escape"
        >
          <v-icon size="20">
            {{ mdiClose }}
          </v-icon>
        </v-btn>
      </v-card>

      <!-- SAVE EDITING HOLD OR ADDING HOLD -->
      <div
        v-if="addingMode || editingMode"
        class="d-flex mt-1"
      >
        <v-card class="pa-1 mr-1">
          <v-btn
            variant="text"
            block
            :loading="savingHold"
            @click="saveHold"
          >
            <v-icon start>
              {{ mdiContentSave }}
            </v-icon>
            {{ $t('actions.save') }}
          </v-btn>
        </v-card>
        <v-card class="pa-1 mr-1">
          <v-btn
            style="min-width: 36px"
            class="px-0"
            variant="text"
            :title="$t('actions.cancel')"
            @click="escape"
          >
            <v-icon>
              {{ mdiClose }}
            </v-icon>
          </v-btn>
        </v-card>
      </div>
    </div>

    <!-- TOOL BOX LEFT SIDE -->
    <div class="spray-wall-editor-toolbar --right-side d-flex">
      <v-card class="pa-1 mr-1">
        <v-btn
          :active="enableMouseDrag"
          variant="text"
          :color="enableMouseDrag ? 'deep-purple-accent-3' : null"
          style="min-width: 36px"
          class="px-0"
          @click="toggleEnableDrag"
        >
          <v-icon color="primary">
            {{ enableMouseDrag ? mdiHandBackRight : mdiHandBackRightOff }}
          </v-icon>
        </v-btn>
      </v-card>
      <v-card class="pa-1 mr-1">
        <v-btn
          :active="holdMasked"
          variant="text"
          :color="holdMasked ? 'deep-purple accent-3' : 'green green-accent-3'"
          style="min-width: 36px"
          class="px-0"
          @click="toggleMask"
        >
          <v-icon :color="!holdMasked ? 'green green-accent-3' : 'primary'">
            {{ mdiCircleOpacity }}
          </v-icon>
        </v-btn>
      </v-card>
      <v-card class="pa-1">
        <v-btn
          variant="text"
          style="min-width: 36px"
          class="px-0"
          @click="$refs.sprayWallEditorHelpDialog.toggleHelpDialog()"
        >
          <v-icon color="primary">
            {{ mdiHelp }}
          </v-icon>
        </v-btn>
      </v-card>
    </div>

    <!-- DIALOG : PIPELINE HELPER -->
    <spray-wall-editor-pipeline-dialog
      ref="sprayWallEditorPipelineDialog"
      :spray-wall-holds="sprayWallHolds"
      :spray-wall="sprayWall"
    />

    <!-- DIALOG : HELP -->
    <spray-wall-editor-help-dialog
      ref="sprayWallEditorHelpDialog"
      :spray-wall="sprayWall"
    />
  </div>
</template>

<script>
import {
  mdiPlus,
  mdiContentSave,
  mdiTrashCan,
  mdiVectorPolygon,
  mdiArrowLeft,
  mdiCreation,
  mdiHelp,
  mdiClose,
  mdiCircleOpacity,
  mdiHandBackRight,
  mdiHandBackRightOff,
  mdiCancel,
  mdiChevronUpCircleOutline
} from '@mdi/js'
import L from 'leaflet'
import 'leaflet-editable'
import { oblykAddHold, oblykHiddenHold } from '~/assets/oblyk-icons'
import 'leaflet/dist/leaflet.css'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SprayWallPipelineCard from '~/components/sprayWallPipelines/SprayWallPipelineCard'
import SprayWallEditorPipelineDialog from '~/components/sprayWalls/SprayWallEditorPipelineDialog'
import AnimateOblykLogo from '~/components/layouts/AnimateOblykLogo'
import SprayWallEditorHelpDialog from '~/components/sprayWalls/SprayWallEditorHelpDialog'
import SprayWallHoldSvg from '~/components/sprayWallHolds/SprayWallHoldSvg'
import { destroyMap } from '~/services/leaflet/LeafletHelpers'

const MIN_ZOOM = -2
const SELECTED_HOLD_COLOR = '#3388ff'

export default {
  name: 'SprayWallMapEditor',
  components: {
    SprayWallHoldSvg,
    SprayWallEditorHelpDialog,
    AnimateOblykLogo,
    SprayWallEditorPipelineDialog,
    SprayWallPipelineCard
  },
  mixins: [ImageVariantHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    sprayWall: {
      type: Object,
      required: true
    },
    sprayWallHolds: {
      type: Array,
      required: true
    },
    sprayWallPipelines: {
      type: Array,
      required: true
    }
  },

  setup () {
    return {
      mdiHandBackRight,
      mdiHandBackRightOff,
      mdiPlus,
      mdiContentSave,
      mdiTrashCan,
      mdiVectorPolygon,
      mdiArrowLeft,
      mdiCreation,
      mdiHelp,
      mdiClose,
      oblykAddHold,
      oblykHiddenHold,
      mdiCircleOpacity,
      mdiCancel,
      mdiChevronUpCircleOutline
    }
  },

  data () {
    return {
      addingMode: false,
      editingMode: false,
      savingHold: false,
      selectedHold: null,
      editingHoldId: null,
      deletingHold: false,
      activatingHold: false,
      togglingHiddenHold: false,
      runningPipeline: false,
      holdMasked: false,
      enableMouseDrag: true,
      tempDrag: false
    }
  },

  computed: {
    url () {
      return this.imageVariant(this.sprayWall.attachments.picture, { fit: 'scale-down', height: 4000, width: 4000 })
    },

    bounds () {
      return [[0, 0], [this.sprayWall.picture_height, this.sprayWall.picture_width]]
    },

    runningPipelines () {
      const pipelines = []
      for (const pipeline of this.sprayWallPipelines) {
        if (pipeline.running) {
          pipelines.push(pipeline)
        }
      }
      return pipelines
    },

    sprayWallContainerClasses () {
      const classes = []
      if (this.runningPipelines.length > 0) {
        classes.push('pipeline-running')
      }
      if (this.holdMasked) {
        classes.push('--hold-masked')
      }
      return classes.join(' ')
    }
  },

  watch: {
    enableMouseDrag (enabled) {
      this.applyMapDrag(enabled)
    },

    url (url) {
      this.imageOverlay?.setUrl(url)
    },

    bounds (bounds) {
      this.imageOverlay?.setBounds(L.latLngBounds(bounds))
    },

    // Polygones des prises : remplace le rendu de <editable-polygon> (voir syncHoldLayers)
    sprayWallHolds: [
      {
        handler () {
          this.syncHoldLayers()
        },
        deep: true
      },
      'onSprayWallHoldsChange'
    ],

    selectedHold () {
      this.styleHoldLayers()
    },

    editingHoldId () {
      this.syncHoldLayers()
    }
  },

  created () {
    // Objets Leaflet volontairement hors de data() : ils doivent rester non réactifs
    this.pictureMap = null
    this.imageOverlay = null
    this.drawingHoldPolygon = null
    this.holdLayers = {}
  },

  mounted () {
    this.initMap()
    window.addEventListener('keydown', this.onKey)
    if (this.sprayWallHolds.length === 0) {
      this.$refs.sprayWallEditorHelpDialog.toggleHelpDialog()
    }
  },

  beforeUnmount () {
    window.removeEventListener('keydown', this.onKey)
    this.pictureMap?.getContainer().removeEventListener('mousedown', this.onMapMouseDown, true)
    destroyMap(this.pictureMap)
    this.pictureMap = null
    this.imageOverlay = null
    this.drawingHoldPolygon = null
    this.holdLayers = {}
  },

  methods: {
    onSprayWallHoldsChange () {
      if (this.selectedHold === null) { return }

      const hold = this.sprayWallHolds.find(item => item.id === this.selectedHold.id)
      if (!hold) {
        this.escape()
      } else if (hold !== this.selectedHold) {
        this.selectedHold = hold
      }
    },

    onKey (e) {
      // ne pas intercepter pendant une saisie de texte
      const t = e.target
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) {
        return
      }

      // Ctrl/Cmd + "+" = zoom du navigateur : on laisse faire
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return
      }

      if (e.key === 'p' && !e.repeat) {
        e.preventDefault()
        this.addHold()
        return true
      }

      if (e.key === 'e' && !e.repeat) {
        e.preventDefault()
        this.editHold()
        return true
      }

      if (e.key === 'Enter' && !e.repeat) {
        e.preventDefault()
        this.saveHold()
        return true
      }

      if (e.key === 'Escape' && !e.repeat) {
        e.preventDefault()
        this.escape()
        return true
      }

      if (e.key === 'Delete' && !e.repeat) {
        e.preventDefault()
        this.deleteHold()
        return true
      }
    },

    escape () {
      if (this.drawingHoldPolygon !== null) {
        this.drawingHoldPolygon.disableEdit()
        if (this.addingMode) {
          this.drawingHoldPolygon.remove()
        }
        this.drawingHoldPolygon = null
      }
      this.stopFreezingEditingHold()
      this.selectedHold = null
      this.addingMode = false
      this.editingMode = false
      this.enableMouseDrag = true
    },

    holdColor (hold) {
      if (hold.active) {
        return 'rgb(255, 255, 255)'
      } else {
        return 'rgb(255, 0, 0)'
      }
    },

    selectHold (hold) {
      // Switch to edit mode is
      if (this.selectedHold?.id === hold?.id && !this.editingMode) {
        this.editHold()
        return true
      } else if (this.editingMode || this.addingMode) {
        return true
      }
      this.selectedHold = hold
    },

    initMap () {
      this.pictureMap = L.map(this.$refs.pictureMapContainer, {
        crs: L.CRS.Simple,
        minZoom: MIN_ZOOM,
        center: [0, 0],
        zoom: 0,
        zoomControl: false,
        zoomSnap: 0.2,
        zoomDelta: 0.2,
        doubleClickZoom: false,
        keyboard: false,
        editable: true
      })
      this.imageOverlay = L.imageOverlay(this.url, this.bounds).addTo(this.pictureMap)
      this.syncHoldLayers()
      this.setPictureMapView()
      this.patchEditableClickTolerance()
      this.pictureMap.getContainer().addEventListener('mousedown', this.onMapMouseDown, true)
    },

    holdStyle (hold) {
      const color = hold.id === this.selectedHold?.id ? SELECTED_HOLD_COLOR : this.holdColor(hold)
      return {
        color,
        fillColor: color,
        dashArray: hold.hidden_hold ? '6, 6' : null
      }
    },

    // Ajoute, met à jour et retire les polygones des prises selon sprayWallHolds.
    // La prise en cours d'édition garde les points de son éditeur (leaflet-editable).
    syncHoldLayers () {
      if (!this.pictureMap) { return }

      const holdIds = new Set()
      for (const hold of this.sprayWallHolds) {
        const key = String(hold.id)
        holdIds.add(key)
        let layer = this.holdLayers[key]
        if (!layer) {
          layer = L.polygon(this.pointsToLatLngs(hold.points), {
            fillOpacity: 0.2,
            weight: 3,
            className: 'spray-wall-hold-polygon',
            ...this.holdStyle(hold)
          })
          layer.on('click', () => {
            this.selectHold(this.sprayWallHolds.find(item => item.id === hold.id) || hold)
          })
          layer.addTo(this.pictureMap)
          this.holdLayers[key] = layer
        } else {
          if (hold.id !== this.editingHoldId) {
            layer.setLatLngs(this.pointsToLatLngs(hold.points))
          }
          layer.setStyle(this.holdStyle(hold))
        }
      }

      for (const key of Object.keys(this.holdLayers)) {
        if (!holdIds.has(key)) {
          const layer = this.holdLayers[key]
          if (layer.editEnabled()) { layer.disableEdit() }
          layer.remove()
          delete this.holdLayers[key]
        }
      }
    },

    styleHoldLayers () {
      for (const hold of this.sprayWallHolds) {
        this.holdLayers[String(hold.id)]?.setStyle(this.holdStyle(hold))
      }
    },

    setPictureMapView () {
      this.pictureMap.fitBounds(
        this.bounds,
        {
          paddingTopLeft: [0, 0],
          paddingBottomRight: [0, 0]
        }
      )
    },

    toggleMask () {
      this.holdMasked = !this.holdMasked
    },

    toggleEnableDrag () {
      this.enableMouseDrag = !this.enableMouseDrag
    },

    toLatLng ([nx, ny]) {
      return [(1 - ny) * this.sprayWall.picture_height, nx * this.sprayWall.picture_width]
    },

    toPoint ({ lat, lng }) {
      return [
        +(lng / this.sprayWall.picture_width).toFixed(4),
        +(1 - lat / this.sprayWall.picture_height).toFixed(4)
      ]
    },

    pointsToLatLngs (points) {
      const latLngs = points.map(this.toLatLng)
      return latLngs
    },

    editHold () {
      if (this.selectedHold === null) {
        return false
      } else if (this.editingMode) {
        this.cancelEdit()
        return false
      }

      const polygonHold = this.holdLayers[String(this.selectedHold.id)]
      if (polygonHold) {
        this.drawingHoldPolygon = polygonHold
        this.freezeEditingHold(this.selectedHold)
        setTimeout(() => {
          this.drawingHoldPolygon.enableEdit()
        }, 150)
        this.editingMode = true
        this.enableMouseDrag = false
      } else {
        this.addHold()
      }
    },

    cancelEdit () {
      this.editingMode = false
      this.enableMouseDrag = true
      if (this.drawingHoldPolygon !== null) {
        this.drawingHoldPolygon.disableEdit()
      }
      this.stopFreezingEditingHold()
    },

    freezeEditingHold (hold) {
      this.editingHoldId = hold.id
    },

    stopFreezingEditingHold () {
      this.editingHoldId = null
    },

    addHold () {
      this.cancelEdit()
      this.selectedHold = null
      this.enableMouseDrag = false
      if (this.addingMode && this.drawingHoldPolygon._latlngs[0]?.length >= 3) {
        this.saveHold().then((saved) => {
          if (!saved) { return }
          this.addingMode = true
          this.enableMouseDrag = false
          this.drawingHoldPolygon = this.pictureMap.editTools.startPolygon()
        })
      } else {
        this.addingMode = true
        this.drawingHoldPolygon = this.pictureMap.editTools.startPolygon()
      }
    },

    saveHold () {
      if ((!this.addingMode && !this.editingMode) || this.drawingHoldPolygon === null || this.savingHold) {
        return Promise.resolve(false)
      }

      const points = []
      const latlngs = this.drawingHoldPolygon._latlngs[0]
      for (const latLng of latlngs) {
        points.push(this.toPoint(latLng))
      }
      this.drawingHoldPolygon.disableEdit()
      this.savingHold = true
      const data = { spray_wall_hold: { points } }
      let promise = new OblykApi(this.$axios, this.$auth)
      promise = this.addingMode
        ? promise.post(`/gyms/${this.sprayWall.gym.id}/spray_walls/${this.sprayWall.id}/spray_wall_holds`, data)
        : promise.put(`/gyms/${this.sprayWall.gym.id}/spray_walls/${this.sprayWall.id}/spray_wall_holds/${this.selectedHold.id}`, data)

      return promise.then(
        () => {
          if (this.addingMode) {
            this.drawingHoldPolygon.remove()
          }
          this.addingMode = false
          this.editingMode = false
          this.savingHold = false
          this.enableMouseDrag = true
          this.stopFreezingEditingHold()
          return true
        },
        (err) => {
          this.savingHold = false
          this.drawingHoldPolygon?.enableEdit()
          this.$bus.emit('alertFromApiError', err, 'sprayWallHold')
          return false
        }
      )
    },

    applyMapDrag (enabled = this.enableMouseDrag) {
      if (!this.pictureMap) { return }

      if (enabled) {
        this.pictureMap.dragging.enable()
      } else {
        this.pictureMap.dragging.disable()
      }
    },

    deleteHold () {
      if (this.selectedHold === null) {
        return false
      }
      this.deletingHold = true
      new OblykApi(this.$axios, this.$auth)
        .delete(`/gyms/${this.sprayWall.gym.id}/spray_walls/${this.sprayWall.id}/spray_wall_holds/${this.selectedHold.id}`)
        .then(() => {
          this.selectedHold = null
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'sprayWallHold')
        })
        .finally(() => {
          this.deletingHold = false
        })
    },

    activateHold () {
      if (this.selectedHold === null) {
        return false
      }
      this.activatingHold = true
      new OblykApi(this.$axios, this.$auth)
        .put(
          `/gyms/${this.sprayWall.gym.id}/spray_walls/${this.sprayWall.id}/spray_wall_holds/${this.selectedHold.id}`,
          {
            active: true
          }
        )
        .then(() => {
          this.selectedHold = null
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'sprayWallHold')
        })
        .finally(() => {
          this.activatingHold = false
        })
    },

    toggleHiddenHold () {
      if (this.selectedHold === null || this.togglingHiddenHold) {
        return false
      }
      this.togglingHiddenHold = true
      new OblykApi(this.$axios, this.$auth)
        .put(
          `/gyms/${this.sprayWall.gym.id}/spray_walls/${this.sprayWall.id}/spray_wall_holds/${this.selectedHold.id}`,
          { spray_wall_hold: { hidden_hold: !this.selectedHold.hidden_hold } }
        )
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'sprayWallHold')
        })
        .finally(() => {
          this.togglingHiddenHold = false
        })
    },

    onMapMouseDown (e) {
      if (this.enableMouseDrag || this.tempDrag) { return }

      const middleClick = e.button === 1
      const ctrlClick = e.button === 0 && (e.ctrlKey || e.metaKey)
      if (!middleClick && !ctrlClick) { return }

      if (middleClick) { e.preventDefault() }

      this.tempDrag = true
      this.pictureMap.dragging.enable()
      window.addEventListener('mouseup', this.onTempDragEnd, { once: true })
    },

    onTempDragEnd () {
      this.tempDrag = false
      this.applyMapDrag()
    },

    patchEditableClickTolerance () {
      const editTools = this.pictureMap?.editTools
      if (!editTools || editTools.__clickTolerancePatched) { return }
      editTools.__clickTolerancePatched = true

      editTools.onMouseup = (e) => {
        const mouseDown = editTools._mouseDown
        const editor = editTools._drawingEditor

        if (mouseDown && editor) {
          editor.onDrawingMouseUp(e)
          if (editTools._drawingEditor === editor && !this.tempDrag) {
            const origin = L.point(mouseDown.originalEvent.clientX, mouseDown.originalEvent.clientY)
            const current = L.point(e.originalEvent.clientX, e.originalEvent.clientY)
            const ratio = window.devicePixelRatio || 1
            const tolerance = this.enableMouseDrag ? 9 * ratio : 50 * ratio

            if (current.distanceTo(origin) < tolerance) {
              editor.onDrawingClick(e)
            }
          }
        }

        editTools._mouseDown = null
      }
    }
  }
}
</script>

<style lang="scss">
.spray-wall-map-editor {
  position: relative;
  .leaflet-container {
    background-color: transparent;
  }
  &.--interactive {
    .leaflet-container {
      .spray-wall-hold-polygon {
        &:hover {
          fill: rgba(116, 58, 213);
          fill-opacity: 0.3;
          stroke: rgba(116, 58, 213, 1);
        }
      }
    }
  }
  &.--editing {
    .leaflet-container {
      .spray-wall-hold-polygon {
        cursor: crosshair;
      }
    }
  }

  .spray-wall-editor-toolbar {
    z-index: 10;
    position: absolute;
    top: 5px;
    &.--right-side {
      right: 5px;
    }
    &.--left-side {
      left: 5px;
    }
    .v-card {
      border-radius: 13px;
      box-shadow: 0 2px 1px -1px rgba(0, 0, 0, 0.05), 0px 1px 1px 0px rgba(0, 0, 0, 0.05), 0px 1px 3px 0px rgba(0, 0, 0, 0.05);
    }
  }
  .pipeline-overlay {
    background-image: radial-gradient(rgba(116, 58, 213, 0.4), rgba(116, 58, 213, 0.08));
    position: absolute;
    height: 100%;
    width: 100%;
    z-index: 10;
    top: 0;
    left: 0
  }
  .leaflet-spray-wall-container {
    height: 100%;
    overflow: hidden;
    position: relative;
    .leaflet-image-layer {
      border-radius: 8px;
    }
    &.--hold-masked {
      .spray-wall-hold-polygon {
        fill: #4CAF50;
        fill-opacity: 0.8;
        stroke: #81C784;
      }
    }
    &.pipeline-running {
      .leaflet-image-layer {
        animation: scan-shadow 3s ease-in-out infinite alternate;
      }
    }
  }

  @keyframes scan-shadow {
    from { box-shadow: 0 0 14px 0   rgba(116, 58, 213, .35); }
    to   { box-shadow: 0 0 44px 10px rgba(116, 58, 213, .60); }
  }

  /* Retour doux quand l'animation s'arrête */
  .leaflet-spray-wall-container.pipeline-running .leaflet-image-layer { transition: box-shadow .6s ease; }

  @media (prefers-reduced-motion: reduce) {
    .leaflet-spray-wall-container.pipeline-running .leaflet-image-layer { animation-duration: 10s; }
  }
}
</style>
