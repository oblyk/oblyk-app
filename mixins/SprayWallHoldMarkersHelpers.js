const EPSILON = 1e-9
const TAPE_HALF_ANGLE = 35
const TAPE_AXES = [90, 60, 120, 30, 150, 0, 180, 330, 210, 270]

const cross = (a, b) => a[0] * b[1] - a[1] * b[0]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]

function direction (deg) {
  const rad = deg * Math.PI / 180
  return [Math.cos(rad), Math.sin(rad)]
}

function boundingBox (polygon) {
  const xs = polygon.map(point => point[0])
  const ys = polygon.map(point => point[1])
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys)
  }
}

function rectangleSegments (rect) {
  const a = [rect.x, rect.y]
  const b = [rect.x + rect.width, rect.y]
  const c = [rect.x + rect.width, rect.y + rect.height]
  const d = [rect.x, rect.y + rect.height]
  return [[a, b], [b, c], [c, d], [d, a]]
}

function pointInPolygon (point, polygon) {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    if ((yi > point[1]) !== (yj > point[1]) && point[0] < (xj - xi) * (point[1] - yi) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

function segmentsIntersect ([p1, p2], [q1, q2]) {
  const r = sub(p2, p1)
  const s = sub(q2, q1)
  const den = cross(r, s)
  if (Math.abs(den) < EPSILON) { return false }
  const w = sub(q1, p1)
  const t = cross(w, s) / den
  const u = cross(w, r) / den
  return t >= 0 && t <= 1 && u >= 0 && u <= 1
}

function segmentHitsPolygon (segment, polygon) {
  if (pointInPolygon(segment[0], polygon) || pointInPolygon(segment[1], polygon)) { return true }
  for (let i = 0; i < polygon.length; i++) {
    if (segmentsIntersect(segment, [polygon[i], polygon[(i + 1) % polygon.length]])) { return true }
  }
  return false
}

function segmentInBounds (segment, width, height) {
  return segment.every(([x, y]) => x >= 0 && x <= width && y >= 0 && y <= height)
}

export function holdPixelPolygon (hold, width, height) {
  return (hold.points || []).map(([x, y]) => [x * width, y * height])
}

export function holdPixelCenter (hold, polygon, width, height) {
  const candidates = []
  if (Number.isFinite(hold.cx) && Number.isFinite(hold.cy)) {
    candidates.push([hold.cx * width, hold.cy * height])
  }
  const box = boundingBox(polygon)
  candidates.push([(box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2])
  return candidates.find(candidate => pointInPolygon(candidate, polygon)) || candidates[0]
}

export function exitPoint (center, dir, polygon) {
  let best = 0
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i]
    const b = polygon[(i + 1) % polygon.length]
    const edge = sub(b, a)
    const w = sub(a, center)
    const den = cross(dir, edge)
    if (Math.abs(den) < EPSILON) { continue }
    const t = cross(w, edge) / den
    const u = cross(w, dir) / den
    if (t > 0 && u >= 0 && u <= 1 && t > best) { best = t }
  }
  return [center[0] + dir[0] * best, center[1] + dir[1] * best]
}

function tapesForAxis (center, polygon, axisDeg, length, gap) {
  return [axisDeg - TAPE_HALF_ANGLE, axisDeg + TAPE_HALF_ANGLE].map((deg) => {
    const dir = direction(deg)
    const exit = exitPoint(center, dir, polygon)
    return [
      [exit[0] + dir[0] * gap, exit[1] + dir[1] * gap],
      [exit[0] + dir[0] * length, exit[1] + dir[1] * length]
    ]
  })
}

export function startTapes (center, polygon, { obstaclePolygons = [], obstacleSegments = [], length, gap, width, height }) {
  const isFree = segment => segmentInBounds(segment, width, height) &&
    obstaclePolygons.every(obstacle => !segmentHitsPolygon(segment, obstacle)) &&
    obstacleSegments.every(obstacle => !segmentsIntersect(segment, obstacle))

  for (const axis of TAPE_AXES) {
    const tapes = tapesForAxis(center, polygon, axis, length, gap)
    if (tapes.every(isFree)) { return tapes }
  }
  return tapesForAxis(center, polygon, TAPE_AXES[0], length, gap)
}

export function topFrame (polygon, { margin, width, height }) {
  const box = boundingBox(polygon)
  const x = Math.max(0, box.minX - margin)
  const y = Math.max(0, box.minY - margin)
  return {
    x,
    y,
    width: Math.min(width, box.maxX + margin) - x,
    height: Math.min(height, box.maxY + margin) - y
  }
}

export function computeHoldMarkers (routeHolds, { width, height, tapeLength, tapeGap, frameMargin }) {
  const holds = routeHolds
    .filter(hold => (hold.points || []).length >= 3)
    .map(hold => ({ hold, polygon: holdPixelPolygon(hold, width, height) }))

  const markers = {}
  const obstacleSegments = []

  for (const { hold, polygon } of holds.filter(item => item.hold.hold_type === 'top')) {
    const frame = topFrame(polygon, { margin: frameMargin, width, height })
    markers[hold.id] = { frame }
    obstacleSegments.push(...rectangleSegments(frame))
  }

  for (const { hold, polygon } of holds.filter(item => item.hold.hold_type === 'start')) {
    const tapes = startTapes(holdPixelCenter(hold, polygon, width, height), polygon, {
      obstaclePolygons: holds.filter(item => item.hold.id !== hold.id).map(item => item.polygon),
      obstacleSegments,
      length: tapeLength,
      gap: tapeGap,
      width,
      height
    })
    markers[hold.id] = { ...markers[hold.id], tapes }
    obstacleSegments.push(...tapes)
  }

  return markers
}

export const SprayWallHoldMarkersHelpers = {
  methods: {
    holdMarkers (routeHolds, options) {
      return computeHoldMarkers(routeHolds, options)
    }
  }
}
