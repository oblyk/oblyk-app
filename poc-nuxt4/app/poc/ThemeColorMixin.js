// Port de mixins/ThemeColorMixin.js : store Pinia au lieu de $store (ici car ~/mixins pointe vers le dépôt)
import { mapStores } from 'pinia'
import { useThemeStore } from '~/stores/theme'

export const ThemeColorMixin = {
  computed: {
    ...mapStores(useThemeStore)
  },

  watch: {
    'themeStore.theme' () {
      this.setThemeColor()
    }
  },

  mounted () {
    this.setThemeColor()
  },

  methods: {
    setThemeColor () {
      const theme = this.themeStore.getTheme
      const metaTheme = document.querySelector('meta[name="theme-color"]')
      const body = document.querySelector('body')
      if (theme === 'dark') {
        metaTheme.setAttribute('content', '#121212')
        body.style.backgroundColor = '#121212'
      } else {
        metaTheme.setAttribute('content', '#ffffff')
        body.style.backgroundColor = '#ffffff'
      }
    }
  }
}
