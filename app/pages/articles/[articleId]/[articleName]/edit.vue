<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: article?.name || '…' })"
      :back-to="article?.app_path"
    />
    <v-container v-if="article">
      <v-row class="justify-center">
        <v-col>
          <article-form
            :article="article"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { ArticleConcern, useArticleConcern } from '@/concerns/ArticleConcern'
import PageHeader from '~/components/layouts/PageHeader'
import ArticleForm from '@/components/articles/forms/ArticleForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, ArticleForm },
  mixins: [ArticleConcern],

  setup () {
    return useArticleConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.article?.name })
    }
  }
}
</script>
