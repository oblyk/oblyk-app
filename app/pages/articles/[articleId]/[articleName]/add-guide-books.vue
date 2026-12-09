<template>
  <v-container v-if="article">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h1 class="mb-4">
          {{ $t('components.article.addGuideBookInArticle') }}
        </h1>
        <add-guide-book-in-article-form
          :article="article"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ArticleConcern, useArticleConcern } from '@/concerns/ArticleConcern'
import AddGuideBookInArticleForm from '@/components/articles/forms/AddGuideBookInArticleForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { AddGuideBookInArticleForm },
  mixins: [ArticleConcern],

  setup () {
    return useArticleConcern()
  },

  head () {
    return {
      title: "Ajouter un topo à l'article"
    }
  }
}
</script>
