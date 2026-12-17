// Global event bus, available as this.$bus in components:
//   - emit(event, ...args) passes every argument to the listeners;
//   - off(event) without a handler removes ALL the listeners of the event;
//   - an error in a listener does not prevent the others from running.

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
      // Copy of the list: a listener may call on/off while emitting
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

export default defineNuxtPlugin((nuxtApp) => {
  const bus = createEventBus((error, info) => {
    // A listener error is passed to the Vue error handler
    if (typeof nuxtApp.vueApp.config.errorHandler === 'function') {
      nuxtApp.vueApp.config.errorHandler(error, null, info)
    } else {
       
      console.error(error)
    }
  })
  return { provide: { bus } }
})
