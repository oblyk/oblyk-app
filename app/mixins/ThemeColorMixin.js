import { mapStores } from 'pinia'
import { useThemeStore } from '~/stores/theme'

export const ThemeColorMixin = {
  // The meta tag must go through head(): unhead rewrites the tags it manages and would overwrite a value
  // set directly in the DOM
  head () {
    return {
      meta: [
        { name: 'theme-color', content: this.themeStore.getTheme === 'dark' ? '#121212' : '#ffffff' }
      ]
    }
  },

  computed: {
    ...mapStores(useThemeStore)
  },

  watch: {
    'themeStore.theme' () {
      this.setBodyColor()
    }
  },

  mounted () {
    this.setBodyColor()
  },

  methods: {
    setBodyColor () {
      document.body.style.backgroundColor = this.themeStore.getTheme === 'dark' ? '#121212' : '#ffffff'
    }
  }
}
