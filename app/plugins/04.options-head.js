// Options API head(): called with `this`, reactive, declared in the component or in a mixin (concerns).
// defineNuxtComponent does not fit: it only reads the component's own head and calls it with nuxtApp
// instead of `this`.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.mixin({
    created () {
      const head = this.$options.head
      if (typeof head === 'function') {
        useHead(() => head.call(this))
      } else if (head) {
        useHead(head)
      }
    }
  })
})
