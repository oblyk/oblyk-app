<template>
  <v-container v-if="article">
    <v-row class="justify-center">
      <v-col>
        <h2 class="mb-4">
          {{ $t('actions.edit') }} {{ article.name }}
        </h2>
        <article-form
          :article="article"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ArticleConcern, useArticleConcern } from '@/concerns/ArticleConcern'
import ArticleForm from '@/components/articles/forms/ArticleForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { ArticleForm },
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
