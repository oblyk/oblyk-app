<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: word?.name || '…' })"
      :back-to="word?.app_path"
    />
    <v-container v-if="word">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <word-form
            :word="word"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { WordConcern, useWordConcern } from '~/concerns/WordConcern'
import PageHeader from '~/components/layouts/PageHeader'
import WordForm from '~/components/words/forms/WordForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, WordForm },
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
