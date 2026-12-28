<template>
  <div>
    <page-header
      :title="$t('components.article.addCragInArticle')"
      :back-to="article?.app_path"
    />
    <v-container v-if="article">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <add-crag-in-article-form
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
import AddCragInArticleForm from '@/components/articles/forms/AddCragInArticleForm'

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, AddCragInArticleForm },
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
