// Records of the local database used by the tests. Change them here if they are missing from yours.
export const crag = {
  name: 'Orpierre',
  path: '/crags/107/orpierre-chateau-cascade-belleric'
}

// Sector of the crag above
export const cragSector = {
  path: '/crag-sectors/632/anticlinal'
}

// Routes of the crag above where the test account adds an ascent: one per project, as they run at the same time
export const cragRoutes = {
  desktop: { id: 9273, path: '/crag-routes/9273/amnesty-international' },
  mobile: { id: 9226, path: '/crag-routes/9226/amelie-melodie' }
}

// Page displayed after signing in, see expectDashboard in test.js
export const dashboardPath = '/'

// Guide book listed on the crag above
export const guideBook = {
  path: '/guide-book-papers/416/orpierre-le-village-qui-grimpe-grimper-dans-les-hautes-alpes-orpierre-sigottier-chateauneuf-de-chabre'
}

export const gym3d = {
  name: 'Climb Up Lyon Gerland',
  path: '/gyms/3/climb-up-lyon-gerland',
  spacePath: '/gyms/3/climb-up-lyon-gerland/spaces/277/face-sud'
}

export const gym2d = {
  name: 'Moov',
  path: '/gyms/604/moov',
  spacePath: '/gyms/604/moov/spaces/518/tokyowall'
}

export const contest = {
  path: '/gyms/3/climb-up-lyon-gerland/contests/301/team-contest-test'
}
