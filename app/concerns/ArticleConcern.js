import { useApiResource } from '~/composables/useApiResource'
import { DateHelpers } from '@/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useArticleConcern () {
  const { article, articlePending, articleError, refreshArticle } = useApiResource('article', params => `/articles/${params.articleId}`, { notFoundError: true })
  return { article, articlePending, articleError, refreshArticle }
}

export const ArticleConcern = {
  mixins: [DateHelpers, ImageVariantHelpers],

  computed: {
    articleMetaImage () {
      if (this.article) {
        return this.imageVariant(this.article.attachments.cover, { fit: 'scale-down', width: 1920, height: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    articleMetaUrl () {
      if (this.article) {
        return `${AppEnv.appUrl}${this.article.app_path}`
      }
    },
    articleMetaPublishTime () {
      if (this.article) {
        return this.isoDate(this.article.published_at)
      }
    },
    articleMetaAuthor () {
      if (this.article) {
        return this.article.author.name
      }
    }
  },

  head () {
    return {
      title: this.article?.name,
      meta: [
        {
          name: 'description',
          content: this.article?.description
        },
        {
          property: 'og:title',
          content: this.article?.name
        },
        {
          property: 'og:type',
          content: 'article'
        },
        {
          property: 'og:description',
          content: this.article?.description
        },
        {
          property: 'og:image',
          content: this.articleMetaImage
        },
        {
          property: 'og:url',
          content: this.articleMetaUrl
        },
        {
          property: 'article:published_time',
          content: this.articleMetaPublishTime
        },
        {
          property: 'article:author',
          content: this.articleMetaAuthor
        },
        {
          property: 'article:section',
          content: 'Sport'
        },
        {
          property: 'article:tag',
          content: 'Climbing'
        }
      ],
      link: [
        { rel: 'preload', href: this.articleMetaImage, as: 'image' }
      ]
    }
  }
}
