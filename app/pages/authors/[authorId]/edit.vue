<template>
  <div>
    <spinner v-if="!author" />
    <v-container v-if="author">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('actions.edit') }} {{ author.name }}
          </h2>
          <author-form
            :author="author"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { AuthorConcern } from '~/concerns/AuthorConcern'
import Spinner from '~/components/layouts/Spiner'
import AuthorForm from '~/components/authors/forms/AuthorForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AuthorForm, Spinner },
  mixins: [AuthorConcern],

  head () {
    return {
      title: this.$t('actions.editName', { name: this.author?.name })
    }
  }
}
</script>
