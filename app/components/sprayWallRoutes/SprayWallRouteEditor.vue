<template>
  <div
    ref="viewport"
    style="height: 100%"
    class="spray-wall-route-editor-viewport"
    @pointerdown="onPointerDown"
    @click="onViewportClick"
  >
    <div
      ref="area"
      class="spray-wall-route-editor-area"
      :style="{ aspectRatio: `${W} / ${H}` }"
    >
      <v-img
        :src="url()"
        draggable="false"
        width="100%"
        height="100%"
        alt="Image"
      />

      <svg :viewBox="`0 0 ${W} ${H}`">
        <defs>
          <mask
            id="veil-mask"
            maskUnits="userSpaceOnUse"
            :width="W"
            :height="H"
            x="0"
            y="0"
          >
            <rect :width="W" :height="H" fill="white" />
            <path
              v-for="(hold, holdIndex) in routeHolds"
              :key="`hold-index-${holdIndex}`"
              :d="holdPath(hold)"
              fill="black"
            />
          </mask>
        </defs>

        <!-- voile -->
        <rect
          :width="W"
          :height="H"
          fill="black"
          :fill-opacity="overlayOpacity"
          class="rounded"
          mask="url(#veil-mask)"
          pointer-events="none"
        />

        <!-- prises cachées hors du bloc : toujours visibles -->
        <path
          v-for="hold in hiddenHolds"
          :key="`hidden-hold-${hold.id}`"
          :d="holdPath(hold)"
          class="hidden-hold"
          fill="none"
          stroke="rgba(255, 255, 255, 0.5)"
          :stroke-width="strokeWidth * 1"
          :stroke-dasharray="`${strokeWidth * 3} ${strokeWidth * 3}`"
          stroke-linecap="round"
          pointer-events="none"
        />

        <path
          v-for="(hold, routeHoldIndex) in routeHolds"
          :key="`selected-hold-index-${routeHoldIndex}`"
          :d="holdPath(hold)"
          :stroke="holdColor(hold.hold_usage)"
          :class="selectedHold?.id === hold.id ? 'selected-hold' : 'unselected-hold'"
          :stroke-width="strokeWidth * (selectedHold?.id === hold.id ? 6 : 4)"
          :stroke-dasharray="hold.hidden_hold && selectedHold?.id !== hold.id ? `${strokeWidth * 4} ${strokeWidth * 8}` : null"
          stroke-linecap="round"
          pointer-events="none"
        />

        <g
          class="hold-markers"
          fill="none"
          stroke-linecap="round"
          pointer-events="none"
        >
          <line
            v-for="tape in holdMarkerShapes.tapes"
            :key="tape.key"
            :x1="tape.x1"
            :y1="tape.y1"
            :x2="tape.x2"
            :y2="tape.y2"
            :stroke="tape.color"
            :stroke-width="tape.strokeWidth"
          />
          <rect
            v-for="frame in holdMarkerShapes.frames"
            :key="frame.key"
            :x="frame.x"
            :y="frame.y"
            :width="frame.width"
            :height="frame.height"
            stroke-linejoin="round"
            :stroke="frame.color"
            :stroke-width="frame.strokeWidth"
          />
        </g>

        <path
          v-for="(hold, holdIndex) in sprayWallHolds"
          :key="`all-hold-index-${holdIndex}`"
          :d="holdPath(hold)"
          class="available-hold"
          fill="transparent"
          stroke="transparent"
          :stroke-width="strokeWidth * 3"
          pointer-events="all"
          @click.stop="onHoldClick(hold, $event)"
        />
      </svg>
    </div>

    <!-- TOP LEFT TOOLBAR -->
    <div class="toolbar-top-left">
      <v-card rounded="pill" theme="dark">
        <v-btn
          icon
          variant="text"
          exact
          :to="backPath"
        >
          <v-icon>
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>
      </v-card>
    </div>

    <!-- TOP LEFT TOOLBAR -->
    <div class="toolbar-top-center">
      <v-btn
        elevation="0"
        :disabled="!registrable"
        color="deep-purple-accent-3"
        @click="$refs.sprayWallRouteEditorDialog.openDialog()"
      >
        <v-icon start>
          {{ mdiContentSave }}
        </v-icon>
        {{ sprayWallRoute?.id ? $t('actions.edit') : $t('actions.add') }}
      </v-btn>
    </div>

    <!-- TOP RIGHT TOOLBAR -->
    <div class="toolbar-top-right">
      <v-card rounded="pill" theme="dark">
        <v-btn
          icon
          variant="text"
          @click.stop="recenter"
        >
          <v-icon>
            {{ mdiArrowCollapse }}
          </v-icon>
        </v-btn>
      </v-card>
    </div>

    <v-slide-y-transition>
      <div
        v-if="selectedHold"
        class="bottom-toolbar d-flex"
      >
        <!-- HAND / HAND_OR_FOOT / FOOT -->
        <div
          class="hold-type-btn --hand-hold"
          :class="selectedHold.hold_usage === 'hand' ? '--selected-hold-type' : ''"
          @click.stop="setSelectedHoldUsage('hand')"
        >
          <v-btn icon variant="text">
            <v-icon>
              {{ mdiHandFrontRight }}
            </v-icon>
          </v-btn>
          <div class="button-label">
            {{ $t('models.sprayWallRouteHolds.names.hand') }}
          </div>
        </div>
        <div
          class="hold-type-btn --middle-hold"
          :class="selectedHold.hold_usage === 'hand_or_foot' ? '--selected-hold-type' : ''"
          @click.stop="setSelectedHoldUsage('hand_or_foot')"
        >
          <v-btn icon variant="text">
            <v-icon>
              {{ oblykHandOrFoot }}
            </v-icon>
          </v-btn>
          <div class="button-label">
            {{ $t('models.sprayWallRouteHolds.names.hand_or_foot') }}
          </div>
        </div>
        <div
          class="hold-type-btn --foot-hold"
          :class="selectedHold.hold_usage === 'foot' ? '--selected-hold-type' : ''"
          @click.stop="setSelectedHoldUsage('foot')"
        >
          <v-btn icon variant="text">
            <v-icon>
              {{ mdiFootPrint }}
            </v-icon>
          </v-btn>
          <div class="button-label">
            {{ $t('models.sprayWallRouteHolds.names.feet') }}
          </div>
        </div>

        <div class="toolbar-separator" />

        <!-- START / TOP -->
        <div
          class="hold-type-btn --start-and-top-hold"
          :class="selectedHold.hold_type === 'start' ? '--selected-hold-type' : ''"
          @click.stop="setSelectedHoldType('start')"
        >
          <v-btn icon variant="text">
            <v-icon>
              {{ oblykStartHold }}
            </v-icon>
          </v-btn>
          <div class="button-label">
            {{ $t('models.sprayWallRouteHolds.names.start') }}
          </div>
        </div>
        <div
          class="hold-type-btn --start-and-top-hold mr-2"
          :class="selectedHold.hold_type === 'top' ? '--selected-hold-type' : ''"
          @click.stop="setSelectedHoldType('top')"
        >
          <v-btn icon variant="text">
            <v-icon>
              {{ oblykTopHold }}
            </v-icon>
          </v-btn>
          <div class="button-label">
            {{ $t('models.sprayWallRouteHolds.names.top') }}
          </div>
        </div>
        <div class="hold-type-btn">
          <v-btn icon variant="text" @click.stop="selectedHold = null">
            <v-icon>
              {{ mdiClose }}
            </v-icon>
          </v-btn>
        </div>
      </div>
    </v-slide-y-transition>
    <v-slide-y-transition>
      <div v-if="selectedHold === null" class="bottom-toolbar font-weight-bold text-center pa-1" style="line-height: 1em">
        <small>
          {{ $t('models.sprayWallRoutes.clickOnHoldsForAdd') }}
        </small>
      </div>
    </v-slide-y-transition>

    <spray-wall-route-editor-dialog
      ref="sprayWallRouteEditorDialog"
      :spray-wall="sprayWall"
      :gym="gym"
      :spray-wall-route-holds="routeHolds"
      :spray-wall-route="sprayWallRoute"
      :spray-wall-route-parent="sprayWallRouteParent"
    />
  </div>
</template>

<script>
import {
  mdiArrowCollapse,
  mdiClose,
  mdiHandFrontRight,
  mdiFootPrint,
  mdiArrowLeft,
  mdiContentSave
} from '@mdi/js'
import { oblykStartHold, oblykHandOrFoot, oblykTopHold } from '~/assets/oblyk-icons'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { SprayWallPanzoomMixin } from '~/mixins/SprayWallPanzoomMixin'
import SprayWallRouteEditorDialog from '~/components/sprayWallRoutes/SprayWallRouteEditorDialog'

export default {
  name: 'SprayWallRouteEditor',
  components: { SprayWallRouteEditorDialog },
  mixins: [ImageVariantHelpers, SprayWallPanzoomMixin],
  props: {
    gym: {
      type: Object,
      required: true
    },
    sprayWall: {
      type: Object,
      required: true
    },
    sprayWallRoute: {
      type: Object,
      default: null
    },
    sprayWallRouteParent: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiArrowCollapse,
      mdiClose,
      mdiHandFrontRight,
      mdiFootPrint,
      oblykStartHold,
      mdiArrowLeft,
      mdiContentSave,
      oblykHandOrFoot,
      oblykTopHold
    }
  },

  data () {
    return {
      overlayOpacity: 0.5,
      selectedHold: null,
      routeHolds: [],
      registrable: false,
      sprayWallHolds: this.sprayWall.spray_wall_holds,
      panzoomMinVisible: 80
    }
  },

  computed: {
    backPath () {
      if (this.sprayWallRouteParent) {
        return this.sprayWallRouteParent.app_path
      } else if (this.sprayWallRoute) {
        return this.sprayWallRoute.app_path
      } else {
        return this.sprayWall.app_path
      }
    },

    hiddenHolds () {
      const routeHoldIds = new Set(this.routeHolds.map(routeHold => routeHold.id))
      return this.sprayWallHolds.filter(hold => hold.hidden_hold && hold.active !== false && !routeHoldIds.has(hold.id))
    }
  },

  mounted () {
    this.setSprayWallRouteHolds()
    this.setSprayWallRouteFormParent()
    this.setRegistrable()
  },

  methods: {
    url () {
      return this.imageVariant(this.sprayWall.attachments.picture, { fit: 'scale-down', height: 4000, width: 4000 })
    },

    unselectedHold () {
      this.selectedHold = null
    },

    setSprayWallRouteHolds () {
      if (this.sprayWallRoute === null) { return }

      this.pushRouteHoldsFrom(this.sprayWallRoute)
    },

    setSprayWallRouteFormParent () {
      if (this.sprayWallRouteParent === null) { return }

      this.pushRouteHoldsFrom(this.sprayWallRouteParent)
    },

    pushRouteHoldsFrom (sprayWallRoute) {
      for (const routeHold of sprayWallRoute.spray_wall_route_holds || []) {
        const hold = this.sprayWallHolds.find(item => parseInt(item.id) === parseInt(routeHold.spray_wall_hold.id))
        if (!hold) { continue }
        this.routeHolds.push(this.buildRouteHold(hold, routeHold))
      }
    },

    buildRouteHold (hold, { hold_type: holdType, hold_usage: holdUsage }) {
      return {
        ...hold,
        hold_type: holdType || 'middle',
        hold_usage: holdUsage || 'hand_or_foot'
      }
    },

    addHold (hold) {
      if (hold.id === this.selectedHold?.id) {
        this.deleteHold()
        return
      }

      let routeHold = this.routeHolds.find(item => item.id === hold.id)
      if (!routeHold) {
        routeHold = this.buildRouteHold(hold, { hold_type: this.routeHolds.length === 0 ? 'start' : 'middle' })
        this.routeHolds.push(routeHold)
      }
      this.selectedHold = routeHold
      this.setRegistrable()
    },

    setSelectedHoldType (type) {
      this.selectedHold.hold_type = this.selectedHold.hold_type === type ? 'middle' : type
      this.setRegistrable()
    },

    setSelectedHoldUsage (usage) {
      this.selectedHold.hold_usage = usage
    },

    deleteHold () {
      const index = this.routeHolds.findIndex(item => item.id === this.selectedHold.id)
      this.routeHolds.splice(index, 1)
      this.selectedHold = null
      this.setRegistrable()
    },

    setRegistrable () {
      const startsHold = this.routeHolds.findIndex(item => item.hold_type === 'start')
      const topsHold = this.routeHolds.findIndex(item => item.hold_type === 'top')
      this.registrable = startsHold !== -1 && topsHold !== -1
    },

    onHoldClick (hold, e) {
      if (this.isTap(e)) { this.addHold(hold) }
    },

    onViewportClick (e) {
      if (this.isTap(e)) { this.unselectedHold() }
    }
  }
}
</script>

<style lang="scss">
.spray-wall-route-editor-viewport {
  overflow: hidden;
  position: relative;
  background-color: rgb(40, 40, 40);
  .spray-wall-route-editor-area {
    position: relative;
    svg {
      position: absolute; inset: 0; width: 100%; height: 100%;
      .available-hold {
        transition: fill 0.2s, stroke 0.2s;
        &:hover {
          fill: rgba(255, 255, 255, 0.1);
          stroke: rgba(255, 255, 255, 0.3);
        }
      }
      .unselected-hold {
        fill: none;
      }
      .selected-hold {
        stroke-dasharray: 10 15;
        fill: rgba(24, 255, 255, 0.4);
        animation: selectedHoldAnimation 1.5s linear infinite;
      }
    }
  }
  .toolbar-top-right, .toolbar-top-left, .toolbar-top-center {
    position: absolute;
    top: 5px;
  }
  .toolbar-top-right {
    right: 5px;
  }
  .toolbar-top-left {
    left: 5px;
  }
  .toolbar-top-center {
    left: 50%;
    transform: translateX(-50%);
  }
  .bottom-toolbar {
    position: absolute;
    bottom: 10px;
    color: white;
    left: 50%;
    transform: translateX(-50%);
    background-color: rgba(0, 0, 0, 0.3);
    border-radius: 6px;
    .toolbar-separator {
      width: 1px;
      margin: 6px 4px;
      background-color: rgba(255, 255, 255, 0.5);
    }
    .hold-type-btn {
      border-style: solid;
      border-width: 2px;
      border-radius: 6px;
      padding-top: 4px;
      border-color: rgba(255, 255, 255, 0);
      width: 50px;
      text-align: center;
      &.--hand-hold {
        &:hover {
          border-color: rgba(130, 177, 255, 1);
          background-color: rgba(130, 177, 255, 0.2);
        }
      }
      &.--middle-hold {
        &:hover {
          border-color: rgba(255, 255, 255, 1);
          background-color: rgba(255, 255, 255, 0.2);
        }
      }
      &.--foot-hold {
        &:hover {
          border-color: rgba(0, 230, 118, 1);
          background-color: rgba(0, 230, 118, 0.2);
        }
      }
      &.--start-and-top-hold {
        &:hover {
          border-color: rgba(255, 23, 68, 1);
          background-color: rgba(255, 23, 68, 0.2);
        }
      }
      &.--selected-hold-type {
        &.--hand-hold {
          border-color: rgba(130, 177, 255, 1);
          background-color: rgba(130, 177, 255, 0.2);
        }
        &.--middle-hold {
          border-color: rgba(255, 255, 255, 1);
          background-color: rgba(255, 255, 255, 0.2);
        }
        &.--foot-hold {
          border-color: rgba(0, 230, 118, 1);
          background-color: rgba(0, 230, 118, 0.2);
        }
        &.--start-and-top-hold {
          border-color: rgba(255, 23, 68, 1);
          background-color: rgba(255, 23, 68, 0.2);
        }
      }
      .v-btn {
        background-color: rgba(255, 255, 255, 0.8);
      }
      .button-label {
        font-weight: 800;
        font-size: 0.8em;
      }
    }
  }
}
@keyframes selectedHoldAnimation {
  to { stroke-dashoffset: -25; }
}
</style>
