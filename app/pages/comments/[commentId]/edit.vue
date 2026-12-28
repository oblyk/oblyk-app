<template>
  <div>
    <page-header :title="$t('actions.editComment')" />
    <v-container>
      <spinner v-if="loadingComment" />

      <v-row v-if="!loadingComment" class="justify-center">
        <v-col class="global-form-width">
          <comment-form
            submit-methode="put"
            :comment="comment"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CommentConcern } from '~/concerns/CommentConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import CommentForm from '~/components/comments/forms/CommentForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CommentForm, Spinner },
  mixins: [CommentConcern],

  head () {
    return {
      title: this.$t('meta.comments.comment.edit.title')
    }
  }
}
</script>
