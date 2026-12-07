// Vérifie qu'un head() déclaré dans un mixin (comme les concerns Nuxt 2) est pris en compte
export const PocHeadMixin = {
  head () {
    return {
      title: `Oblyk – socle Nuxt 4 (${this.figures ? this.figures.all.crags_count : '?'} falaises)`,
      meta: [
        { hid: 'description', name: 'description', content: 'Preuve de concept Nuxt 4 / Vue 3 / Vuetify 4' }
      ]
    }
  }
}
