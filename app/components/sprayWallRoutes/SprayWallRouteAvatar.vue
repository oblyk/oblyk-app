<template>
  <svg
    :viewBox="viewBox"
    class="spray-wall-route-avatar"
    :class="darkTheme ? 'dark-theme-holds' : 'light-theme-holds'"
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-label="Miniature du bloc"
  >
    <polygon
      v-for="hold in holds"
      :key="`hold-index-${hold.id}`"
      :points="hold.svgPoints"
      fill-opacity="0.55"
      :class="`spray-wall-hold-${hold.hold_usage}`"
      stroke-width="2"
      stroke-linejoin="round"
      vector-effect="non-scaling-stroke"
    />

    <g
      fill="none"
      stroke-linecap="round"
      vector-effect="non-scaling-stroke"
    >
      <line
        v-for="tape in markerShapes.tapes"
        :key="tape.key"
        :x1="tape.x1"
        :y1="tape.y1"
        :x2="tape.x2"
        :y2="tape.y2"
        class="spray-wall-marker"
        stroke-width="3.5"
        vector-effect="non-scaling-stroke"
      />
      <rect
        v-for="frame in markerShapes.frames"
        :key="frame.key"
        :x="frame.x"
        :y="frame.y"
        :width="frame.width"
        :height="frame.height"
        stroke-linejoin="round"
        class="spray-wall-marker"
        stroke-width="3.5"
        vector-effect="non-scaling-stroke"
      />
    </g>
  </svg>
</template>

<script>
import { computeHoldMarkers } from '~/mixins/SprayWallHoldMarkersHelpers'

const PRIORITY = { middle: 0, start: 1, top: 2 }
const TAPE_LENGTH = 0.08
const TAPE_GAP = 0.012
const FRAME_MARGIN = 0.025

export default {
  name: 'SprayWallRouteAvatar',
  props: {
    sprayWall: {
      type: Object,
      required: true
    },
    sprayWallRoute: {
      type: Object,
      required: true
    },
    crop: {
      type: Boolean,
      default: true
    },
    theme: {
      type: String,
      default: null
    }
  },

  computed: {
    width () {
      return this.sprayWall.picture_width
    },

    height () {
      return this.sprayWall.picture_height
    },

    darkTheme () {
      let dark = this.$vuetify.theme.current.dark
      if (this.theme) {
        dark = this.theme === 'dark'
      }
      return dark
    },

    holds () {
      return (this.sprayWallRoute.spray_wall_route_holds || [])
        .filter(hold => hold.spray_wall_hold && hold.spray_wall_hold.points)
        .map(hold => ({
          ...hold.spray_wall_hold,
          id: hold.id,
          hold_type: hold.hold_type || 'middle',
          hold_usage: hold.hold_usage || 'hand_or_foot',
          raw: hold.spray_wall_hold.points.map(([x, y]) => [x * this.width, y * this.height])
        }))
        .sort((a, b) => (PRIORITY[a.hold_type] || 0) - (PRIORITY[b.hold_type] || 0))
        .map(h => ({ ...h, svgPoints: h.raw.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ') }))
    },

    holdsFrame () {
      if (!this.crop || this.holds.length === 0) {
        return { cx: this.width / 2, cy: this.height / 2, size: Math.max(this.width, this.height) }
      }
      const all = this.holds.flatMap(h => h.raw)
      const xs = all.map(p => p[0])
      const ys = all.map(p => p[1])
      const minX = Math.min(...xs)
      const maxX = Math.max(...xs)
      const minY = Math.min(...ys)
      const maxY = Math.max(...ys)
      return {
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
        size: Math.max(maxX - minX, maxY - minY, this.width * 0.15) * 1.2
      }
    },

    markerShapes () {
      const size = this.holdsFrame.size
      const markers = computeHoldMarkers(this.holds, {
        width: this.width,
        height: this.height,
        tapeLength: TAPE_LENGTH * size,
        tapeGap: TAPE_GAP * size,
        frameMargin: FRAME_MARGIN * size
      })
      const tapes = []
      const frames = []
      for (const hold of this.holds) {
        const marker = markers[hold.id]
        if (!marker) { continue }
        for (const [tapeIndex, [start, end]] of (marker.tapes || []).entries()) {
          tapes.push({ key: `tape-${hold.id}-${tapeIndex}`, x1: start[0], y1: start[1], x2: end[0], y2: end[1] })
        }
        if (marker.frame) {
          frames.push({ key: `frame-${hold.id}`, ...marker.frame })
        }
      }
      return { tapes, frames }
    },

    viewBox () {
      if (!this.crop || this.holds.length === 0) {
        return `0 0 ${this.width} ${this.height}`
      }
      const { cx, cy } = this.holdsFrame
      let half = this.holdsFrame.size / 2
      const { tapes, frames } = this.markerShapes
      const markerPoints = [
        ...tapes.flatMap(tape => [[tape.x1, tape.y1], [tape.x2, tape.y2]]),
        ...frames.flatMap(frame => [[frame.x, frame.y], [frame.x + frame.width, frame.y + frame.height]])
      ]
      for (const [x, y] of markerPoints) {
        half = Math.max(half, Math.abs(x - cx) * 1.05, Math.abs(y - cy) * 1.05)
      }
      return `${(cx - half).toFixed(1)} ${(cy - half).toFixed(1)} ${(half * 2).toFixed(1)} ${(half * 2).toFixed(1)}`
    }
  }
}
</script>

<style lang="scss">
$hand-dark: #82B1FF;
$hand-light: #448AFF;
$foot: #00E676;
$top: #FF1744;
$hand-or-foot-dark: #FFFFFF;
$hand-or-foot-light: rgb(50, 50, 50);

.spray-wall-route-avatar {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  .spray-wall-hold-foot {
    fill: $foot;
    stroke: $foot;
  }
  .spray-wall-marker {
    stroke: $top;
  }
  &.dark-theme-holds {
    .spray-wall-hold-hand {
      fill: $hand-dark;
      stroke: $hand-dark;
    }
    .spray-wall-hold-hand_or_foot {
      fill: $hand-or-foot-dark;
      stroke: $hand-or-foot-dark;
    }
  }
  &.light-theme-holds {
    .spray-wall-hold-hand {
      fill: $hand-light;
      stroke: $hand-light;
    }
    .spray-wall-hold-hand_or_foot {
      fill: $hand-or-foot-light;
      stroke: $hand-or-foot-light;
    }
  }
}
</style>
