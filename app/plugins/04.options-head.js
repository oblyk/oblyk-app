// head() de l'Options API, comme en Nuxt 2 (vue-meta) : appelé avec `this`, réactif,
// déclaré dans le composant ou dans un mixin (concerns). defineNuxtComponent ne convient pas :
// il ne lit que le head du composant lui-même et l'appelle avec nuxtApp au lieu de `this`.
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
