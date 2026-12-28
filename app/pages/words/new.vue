<template>
  <div>
    <page-header
      :title="$t('components.word.new')"
      back-to="/glossary"
    />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <word-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>
<script>
import PageHeader from '~/components/layouts/PageHeader'
import WordForm from '~/components/words/forms/WordForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, WordForm },

  head () {
    return {
      title: this.$t('meta.words.new.title')
    }
  }
}
</script>
