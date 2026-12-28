<template>
  <div>
    <page-header :title="$t('actions.changeCover')" />
    <v-container v-if="author">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <author-cover-form
            :author="author"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { AuthorConcern } from '~/concerns/AuthorConcern'
import PageHeader from '~/components/layouts/PageHeader'
import AuthorCoverForm from '~/components/authors/forms/AuthorCoverForm'

definePageMeta({ inBackStack: false, orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AuthorCoverForm },
  mixins: [AuthorConcern],

  head () {
    return {
      title: this.$t('meta.authors.author.cover.title')
    }
  }
}
</script>
