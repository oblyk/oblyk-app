import { useApiResource } from '~/composables/useApiResource'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useWordConcern () {
  const { word, wordPending, wordError, refreshWord } = useApiResource('word', params => `/public/words/${params.wordId}`)
  return { word, wordPending, wordError, refreshWord }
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
