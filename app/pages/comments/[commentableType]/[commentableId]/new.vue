<template>
  <div>
    <page-header :title="$t('actions.addComment')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <comment-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import CommentForm from '~/components/comments/forms/CommentForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CommentForm },

  head () {
    return {
      title: this.$t('meta.comments.commentable.new.title')
    }
  }
}
</script>
