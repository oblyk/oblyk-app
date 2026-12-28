// Page listing the resources of a section, when no page exists above them (`/crags/1/name` => `/outdoor`)
const SECTION_PAGES = {
  areas: '/outdoor',
  'crag-routes': '/outdoor',
  'crag-sectors': '/outdoor',
  crags: '/outdoor',
  'guide-book-papers': '/outdoor',
  'gym-chains': '/indoor',
  gyms: '/indoor',
  climbers: '/community'
}

// Resource type in the address of a form (`/photos/Crag/1/new`): `/photos/Crag` is not the page of a photo
const isResourceType = segment => /^[A-Z]/.test(segment)

// Closest existing page above `path`: `/crags/1/name/edit` => `/crags/1/name`. Forms are skipped.
export function parentPath (router, path) {
  const segments = path.split('/').filter(Boolean)
  for (let length = segments.length - 1; length > 0; length--) {
    if (isResourceType(segments[length - 1])) { continue }
    const parent = `/${segments.slice(0, length).join('/')}`
    const { matched, meta } = router.resolve(parent)
    // A last route with children has no page of its own (no index.vue)
    if (matched.length && !matched.at(-1).children.length && meta.inBackStack !== false) { return parent }
  }
  return SECTION_PAGES[segments[0]] || '/'
}
