<template>
  <div>
    <page-header
      :title="$t('components.article.addGuideBookInArticle')"
      :back-to="article?.app_path"
    />
    <v-container v-if="article">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <add-guide-book-in-article-form
            :article="article"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { ArticleConcern, useArticleConcern } from '@/concerns/ArticleConcern'
import PageHeader from '~/components/layouts/PageHeader'
import AddGuideBookInArticleForm from '@/components/articles/forms/AddGuideBookInArticleForm'

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, AddGuideBookInArticleForm },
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
