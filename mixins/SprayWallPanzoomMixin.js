import * as panzoom from 'panzoom'
import { computeHoldMarkers } from '~/mixins/SprayWallHoldMarkersHelpers'

const MARKER_WIDTH = 6
const TAPE_LENGTH = 24
const TAPE_GAP = 2 + MARKER_WIDTH / 2
const FRAME_MARGIN = 10
const MARKER_COLOR = '#FF1744'

export const SprayWallPanzoomMixin = {
  data () {
    return {
      panzoom: null,
      resizeObserver: null,
      scale: 1,
      px: 1,
      gesture: null,
      panzoomMinVisible: null
    }
  },

  computed: {
    W () {
      return this.sprayWall.picture_width
    },

    H () {
      return this.sprayWall.picture_height
    },

    strokeWidth () {
      return 1 / (this.px * this.scale)
    },

    markedHolds () {
      return this.routeHolds || []
    },

    holdMarkerShapes () {
      const holds = this.markedHolds
      const markers = computeHoldMarkers(holds, {
        width: this.W,
        height: this.H,
        tapeLength: TAPE_LENGTH * this.strokeWidth,
        tapeGap: TAPE_GAP * this.strokeWidth,
        frameMargin: FRAME_MARGIN * this.strokeWidth
      })
      const tapes = []
      const frames = []
      for (const hold of holds) {
        const marker = markers[hold.id]
        if (!marker) { continue }
        for (const [tapeIndex, [start, end]] of (marker.tapes || []).entries()) {
          tapes.push({
            key: `tape-${hold.id}-${tapeIndex}`,
            x1: start[0],
            y1: start[1],
            x2: end[0],
            y2: end[1],
            color: MARKER_COLOR,
            strokeWidth: MARKER_WIDTH * this.strokeWidth
          })
        }
        if (marker.frame) {
          frames.push({
            key: `frame-${hold.id}`,
            ...marker.frame,
            color: MARKER_COLOR,
            strokeWidth: MARKER_WIDTH * this.strokeWidth
          })
        }
      }
      return { tapes, frames }
    }
  },

  mounted () {
    const area = this.$refs.area
    this.px = area.clientWidth / this.W
    this.panzoom = panzoom(area, {
      zoomDoubleClickSpeed: 1,
      onTouch: () => false
    })
    this.panzoom.on('pan', this.clampTransform)
    this.panzoom.on('zoom', this.clampTransform)
    this.panzoom.on('transform', () => {
      this.scale = this.panzoom.getTransform().scale
      this.updateTouchAction()
    })
    this.updateMinZoom()
    this.updateTouchAction()

    let lastWidth = this.$refs.viewport.clientWidth
    this.resizeObserver = new ResizeObserver(() => {
      this.updateMinZoom()
      const width = this.$refs.viewport.clientWidth
      if (width !== lastWidth) {
        lastWidth = width
        this.recenter()
      } else {
        this.panzoom.moveBy(0, 0)
      }
    })
    this.resizeObserver.observe(this.$refs.viewport)
    this.recenter()
  },

  beforeDestroy () {
    this.resizeObserver && this.resizeObserver.disconnect()
    this.panzoom && this.panzoom.dispose()
  },

  methods: {
    fitScale () {
      const area = this.$refs.area
      const box = this.$refs.viewport
      return Math.min(box.clientWidth / area.offsetWidth, box.clientHeight / area.offsetHeight)
    },

    updateMinZoom () {
      if (!this.panzoom) { return }
      this.panzoom.setMinZoom(this.fitScale())
    },

    updateTouchAction () {
      const viewport = this.$refs.viewport
      if (!viewport || !this.panzoom) { return }
      const isAtMinZoom = this.panzoom.getTransform().scale <= this.fitScale() * 1.01
      const touchAction = this.panzoomMinVisible === null && isAtMinZoom ? 'pan-y' : 'none'
      if (viewport.style.touchAction !== touchAction) {
        viewport.style.touchAction = touchAction
      }
    },

    clampTransform () {
      const transform = this.panzoom.getTransform()
      const area = this.$refs.area
      const box = this.$refs.viewport
      const minVisible = this.panzoomMinVisible
      const clampAxis = (position, size, boxSize) => {
        if (minVisible !== null) {
          const visible = Math.min(minVisible, size, boxSize)
          return Math.min(boxSize - visible, Math.max(visible - size, position))
        }
        if (size <= boxSize) {
          return (boxSize - size) / 2
        }
        return Math.min(0, Math.max(boxSize - size, position))
      }
      transform.x = clampAxis(transform.x, area.offsetWidth * transform.scale, box.clientWidth)
      transform.y = clampAxis(transform.y, area.offsetHeight * transform.scale, box.clientHeight)
    },

    recenter () {
      const pz = this.panzoom
      if (!pz) { return }
      const area = this.$refs.area
      const box = this.$refs.viewport
      const w = area.offsetWidth
      const h = area.offsetHeight

      const target = this.fitScale()
      const { scale } = pz.getTransform()

      pz.zoomTo(0, 0, target / scale)
      pz.moveTo(
        (box.clientWidth - w * target) / 2,
        (box.clientHeight - h * target) / 2
      )
    },

    onPointerDown (e) {
      if (e.isPrimary) {
        this.gesture = { x: e.clientX, y: e.clientY, multi: false }
      } else if (this.gesture) {
        this.gesture.multi = true
      }
    },

    isTap (e) {
      const g = this.gesture
      if (!g || g.multi) { return false }
      return Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6
    },

    holdColor (usage) {
      if (usage === 'hand') {
        return '#00E5FF'
      } else if (usage === 'foot') {
        return '#00E676'
      } else {
        return '#FFFFFF'
      }
    },

    holdPath (hold) {
      const points = hold.points.map(([x, y]) => ({ x: x * this.W, y: y * this.H }))
      return this.roundedPolygonPath(points, 10)
    },

    roundedPolygonPath (points, radius = 8) {
      const n = points.length
      let d = ''

      for (let i = 0; i < n; i++) {
        const p0 = points[(i - 1 + n) % n]
        const p1 = points[i]
        const p2 = points[(i + 1) % n]

        const v1 = { x: p0.x - p1.x, y: p0.y - p1.y }
        const v2 = { x: p2.x - p1.x, y: p2.y - p1.y }
        const l1 = Math.hypot(v1.x, v1.y) || 1
        const l2 = Math.hypot(v2.x, v2.y) || 1

        const r = Math.min(radius, l1 / 2, l2 / 2)

        const start = { x: p1.x + (v1.x / l1) * r, y: p1.y + (v1.y / l1) * r }
        const end = { x: p1.x + (v2.x / l2) * r, y: p1.y + (v2.y / l2) * r }

        d += (i === 0 ? 'M' : 'L') + `${start.x},${start.y} `
        d += `Q${p1.x},${p1.y} ${end.x},${end.y} `
      }
      return d + 'Z'
    }
  }
}
