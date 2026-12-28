<template>
  <div>
    <page-header :title="$t('actions.editName', { name: author?.name || '…' })" />
    <spinner v-if="!author" />
    <v-container v-if="author">
      <v-row class="justify-center">
        <v-col class="global-form-width">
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
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import AuthorForm from '~/components/authors/forms/AuthorForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AuthorForm, Spinner },
  mixins: [AuthorConcern],

  head () {
    return {
      title: this.$t('actions.editName', { name: this.author?.name })
    }
  }
}
</script>
