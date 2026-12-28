<template>
  <div>
    <page-header
      :title="$t('meta.articles.title')"
      back-to="/oblyk"
    />
    <v-container style="max-width: 900px; min-height: calc(100vh - 420px);">
      <client-only>
        <div
          v-if="$auth.loggedIn && $auth.user.super_admin"
          class="text-right mt-3"
        >
          <v-btn
            to="/articles/new"
            color="primary"
          >
            <v-icon start>
              {{ mdiFountainPenTip }}
            </v-icon>
            {{ $t('actions.writeAnArticle') }}
          </v-btn>
        </div>
      </client-only>
      <v-skeleton-loader
        v-if="articlesPending"
        type="card-avatar"
      />
      <div v-else>
        <article-card
          v-for="(article, articleIndex) in articles"
          :key="`article-index-${articleIndex}`"
          :article="article"
          class="mb-2"
        />
      </div>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { useApiResource } from '~/composables/useApiResource'
import { mdiFountainPenTip } from '@mdi/js'
import PageHeader from '~/components/layouts/PageHeader'
import AppFooter from '@/components/layouts/AppFooter'
import ArticleCard from '~/components/articles/ArticleCard'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PageHeader, ArticleCard, AppFooter },

  setup () {
    const { articles, articlesPending, articlesError, refreshArticles } = useApiResource('articles', () => '/articles', { initial: () => [] })
    return {
      articles, articlesPending, articlesError, refreshArticles,
      mdiFountainPenTip
    }
  },

  head () {
    return {
      title: this.$t('meta.articles.title'),
      meta: [
        { name: 'description', content: this.$t('meta.articles.description') },
        { property: 'og:title', content: this.$t('meta.articles.title') },
        { property: 'og:description', content: this.$t('meta.articles.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/img/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
