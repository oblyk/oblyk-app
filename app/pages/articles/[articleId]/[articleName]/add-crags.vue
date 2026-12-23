<template>
  <v-container v-if="article">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h1 class="mb-4">
          {{ $t('components.article.addCragInArticle') }}
        </h1>

        <add-crag-in-article-form
          :article="article"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ArticleConcern, useArticleConcern } from '@/concerns/ArticleConcern'
import AddCragInArticleForm from '@/components/articles/forms/AddCragInArticleForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { AddCragInArticleForm },
  mixins: [ArticleConcern],

  setup () {
    return useArticleConcern()
  },

  head () {
    return {
      title: "Ajouter une falaise à l'article"
    }
  }
}
</script>
