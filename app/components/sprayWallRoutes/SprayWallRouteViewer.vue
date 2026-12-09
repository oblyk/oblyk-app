<template>
  <div
    ref="viewport"
    style="height: 100%"
    class="spray-wall-route-viewer-viewport"
    @pointerdown="onPointerDown"
    @click="onViewportClick"
  >
    <div
      ref="area"
      class="spray-wall-route-viewer-area"
      :style="{ aspectRatio: `${W} / ${H}` }"
    >
      <v-img
        :src="url()"
        :lazy-src="url(720)"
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
          style="transition: fill-opacity 0.3s"
          mask="url(#veil-mask)"
          pointer-events="none"
        />

        <!-- contour des prises sélectionnées -->
        <path
          v-for="(hold, routeHoldIndex) in routeHolds"
          ref="routeHoldPaths"
          :key="`selected-hold-index-${routeHoldIndex}`"
          :data-hold-id="hold.id"
          :d="holdPath(hold)"
          :stroke="holdColor(hold.hold_usage)"
          :class="selectedHold?.id === hold.id ? 'selected-hold' : 'unselected-hold'"
          :stroke-width="strokeWidth * (selectedHold?.id === hold.id ? 6 : 4)"
          :stroke-dasharray="hold.hidden_hold && selectedHold?.id !== hold.id ? `${strokeWidth * 4} ${strokeWidth * 8}` : null"
          stroke-linecap="round"
          :pathLength="dashPathLengths[hold.id]"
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

        <!-- zones cliquables : TOUTES les prises, invisibles -->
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
  </div>
</template>

<script>
import { mdiArrowCollapse } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { SprayWallPanzoomMixin } from '~/mixins/SprayWallPanzoomMixin'

export default {
  name: 'SprayWallRouteViewer',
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
    clickable: {
      type: Boolean,
      default: false
    },
    sprayWallRoute: {
      type: Object,
      default: null
    },
    selectedHoldCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiArrowCollapse
    }
  },

  data () {
    return {
      selectedHold: null,
      routeHolds: [],
      dashPathLengths: {},
      sprayWallHolds: this.sprayWall?.spray_wall_holds || this.sprayWallRoute.spray_wall_route_holds.map(sprayWallRouteHold => sprayWallRouteHold.spray_wall_hold)
    }
  },

  computed: {
    markedHolds () {
      return this.routeHolds.filter(hold => hold !== this.selectedHold)
    },

    overlayOpacity () {
      if (this.sprayWallRoute || this.selectedHold) {
        return 0.5
      } else {
        return 0
      }
    }
  },

  watch: {
    sprayWallRoute () {
      this.setSprayWallRouteHolds()
    },

    routeHolds () {
      this.$nextTick(this.setDashPathLengths)
    }
  },

  mounted () {
    this.setSprayWallRouteHolds()
  },

  methods: {
    url (size = 4000) {
      return this.imageVariant(this.sprayWall.attachments.picture, { fit: 'scale-down', height: size, width: size })
    },

    unselectedHold () {
      if (!this.clickable) {
        return false
      }

      this.selectedHold = null
      this.routeHolds = []
    },

    setDashPathLengths () {
      const period = 50
      const lengths = {}
      for (const path of this.$refs.routeHoldPaths || []) {
        const length = path.getTotalLength()
        lengths[path.dataset.holdId] = Math.max(1, Math.round(length / period)) * period
      }
      this.dashPathLengths = lengths
    },

    setSprayWallRouteHolds () {
      if (this.sprayWallRoute === null) {
        this.routeHolds = this.selectedHold ? [this.selectedHold] : []
        return
      }
      this.routeHolds = []

      for (const routeHold of this.sprayWallRoute.spray_wall_route_holds || []) {
        const hold = this.sprayWallHolds.find(item => parseInt(item.id) === parseInt(routeHold.spray_wall_hold.id))
        if (!hold) { continue }
        this.routeHolds.push({
          ...hold,
          hold_type: routeHold.hold_type || 'middle',
          hold_usage: routeHold.hold_usage || 'hand_or_foot'
        })
      }
      if (this.selectedHold) { this.routeHolds.push(this.selectedHold) }
    },

    onHoldClick (hold, e) {
      if (!this.clickable) {
        return false
      }

      if (this.isTap(e)) {
        this.selectedHold = hold
        this.routeHolds = [hold]
        if (this.selectedHoldCallback) {
          this.selectedHoldCallback(hold)
        }
      }
    },

    onViewportClick (e) {
      if (!this.clickable) {
        return false
      }

      if (this.isTap(e)) {
        this.unselectedHold()
      }
    }
  }
}
</script>

<style lang="scss">
.spray-wall-route-viewer-viewport {
  overflow: hidden;
  position: relative;
  background-color: rgb(40, 40, 40);
  .spray-wall-route-viewer-area {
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
        stroke-dasharray: 15 35;
        fill: rgba(101, 31, 255, 0.1);
        stroke: #B388FF;
        animation: selectedHoldAnimation 1.5s linear infinite;
      }
    }
  }
  .toolbar-top-right {
    position: absolute;
    top: 5px;
    right: 5px;
  }
}
@keyframes selectedHoldAnimation {
  to { stroke-dashoffset: -50; }
}
</style>
