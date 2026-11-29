// States
export const state = () => ({
  gymRoutesAscents: {},
  cragRoutesAscents: {},
  sprayWallRoutesAscents: {}
})

// Getters
export const getters = {
  gymRoutesAscents: (state) => {
    return state.gymRoutesAscents
  },

  cragRoutesAscents: (state) => {
    return state.cragRoutesAscents
  },

  sprayWallRoutesAscents: (state) => {
    return state.sprayWallRoutesAscents
  }
}

// Actions
export const actions = {
  updateGymAscents ({ commit }, data) {
    commit('gymAscentsMutations', data)
  },

  updateSprayWallRouteAscents ({ commit }, data) {
    commit('sprayWallRouteAscentsMutations', data)
  }
}

// Mutations
export const mutations = {
  gymAscentsMutations (state, payload) {
    state.gymRoutesAscents = {}
    for (const gymRouteId in payload) {
      state.gymRoutesAscents[gymRouteId] = payload[gymRouteId]
    }
  },

  sprayWallRouteAscentsMutations (state, payload) {
    state.sprayWallRoutesAscents = {}
    for (const sprayWallRouteId in payload) {
      state.sprayWallRoutesAscents[sprayWallRouteId] = payload[sprayWallRouteId]
    }
  }
}
