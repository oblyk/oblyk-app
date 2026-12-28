<template>
  <div>
    <page-header
      :title="$t('actions.changeCover')"
      :back-to="article?.app_path"
    />
    <v-container v-if="article">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <article-cover-form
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
import ArticleCoverForm from '@/components/articles/forms/ArticleCoverForm'

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, ArticleCoverForm },
  mixins: [ArticleConcern],

  setup () {
    return useArticleConcern()
  },

  head () {
    return {
      title: "Ajouter une couverture d'article"
    }
  }
}
</script>
