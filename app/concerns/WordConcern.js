import { useApiResource } from '~/composables/useApiResource'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useWordConcern () {
  const { word, wordPending, wordError, refreshWord } = useApiResource('word', params => `/public/words/${params.wordId}`, { notFoundError: true })
  return { word, wordPending, wordError, refreshWord }
}

export const WordConcern = {
  head () {
    return {
      title: `${this.word?.name} - ${this.$t('meta.concerns.word.title')}`,
      meta: [
        { name: 'description', content: this.word?.definition },
        { property: 'og:title', content: `${this.word?.name} - ${this.$t('meta.concerns.word.title')}` },
        { property: 'og:description', content: this.word?.definition },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
