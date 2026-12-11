import { useApiResource } from '~/composables/useApiResource'
import { AppEnv } from '~/services/app-env/AppEnv'

// Chargement de `word` (ancien fetch() du concern) : à appeler dans setup() de la page
export function useWordConcern () {
  return useApiResource('word', params => `/public/words/${params.wordId}`)
}

export const WordConcern = {
  head () {
    return {
      title: `${this.word?.name} - ${this.$t('meta.concerns.word.title')}`,
      meta: [
        { hid: 'description', name: 'description', content: this.word?.definition },
        { hid: 'og:title', property: 'og:title', content: `${this.word?.name} - ${this.$t('meta.concerns.word.title')}` },
        { hid: 'og:description', property: 'og:description', content: this.word?.definition },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
