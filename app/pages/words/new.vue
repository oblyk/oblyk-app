<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('components.word.new') }}
        </h2>
        <word-form
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script>
import WordForm from '~/components/words/forms/WordForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { WordForm },

  head () {
    return {
      title: this.$t('meta.words.new.title')
    }
  }
}
</script>
