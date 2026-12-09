<template>
  <v-container v-if="word">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.edit') }}
          {{ word.name }}
        </h2>
        <word-form
          :word="word"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { WordConcern, useWordConcern } from '~/concerns/WordConcern'
import WordForm from '~/components/words/forms/WordForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { WordForm },
  mixins: [WordConcern],

  setup () {
    return useWordConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.word?.name })
    }
  }
}
</script>
