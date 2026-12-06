import Vue from 'vue'

// Bus d'événements global, accessible par this.$bus dans les composants.
// Remplace this.$root.$emit / $on / $off, qui n'existent plus en Vue 3.
// Même sémantique que l'ancien bus :
//   - emit(event, ...args) transmet tous les arguments aux écouteurs ;
//   - off(event) sans handler retire TOUS les écouteurs de l'événement ;
//   - l'erreur d'un écouteur n'empêche pas les autres de s'exécuter.
// eslint-disable-next-line no-console
export function createEventBus (onError = console.error) {
  const listeners = new Map()

  return {
    on (event, handler) {
      if (!listeners.has(event)) {
        listeners.set(event, [])
      }
      listeners.get(event).push(handler)
    },

    off (event, handler) {
      if (!handler) {
        listeners.delete(event)
        return
      }
      const handlers = (listeners.get(event) || []).filter(listener => listener !== handler)
      if (handlers.length > 0) {
        listeners.set(event, handlers)
      } else {
        listeners.delete(event)
      }
    },

    emit (event, ...args) {
      // Copie de la liste : un écouteur peut faire on/off pendant l'émission
      const handlers = [...(listeners.get(event) || [])]
      handlers.forEach((handler) => {
        try {
          handler(...args)
        } catch (error) {
          onError(error, `event bus handler for "${event}"`)
        }
      })
    }
  }
}

export default (_context, inject) => {
  const onError = (error, info) => {
    if (typeof Vue.config.errorHandler === 'function') {
      Vue.config.errorHandler(error, undefined, info)
    } else {
      // eslint-disable-next-line no-console
      console.error(error)
    }
  }
  inject('bus', createEventBus(onError))
}
