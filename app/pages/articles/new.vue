<template>
  <div>
    <page-header :title="$t('actions.writeAnArticle')" />
    <v-container>
      <v-row class="justify-center">
        <v-col>
          <article-form submit-methode="post" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import ArticleForm from '~/components/articles/forms/ArticleForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, ArticleForm },

  head () {
    return {
      title: 'Nouvel article'
    }
  }
}
</script>
