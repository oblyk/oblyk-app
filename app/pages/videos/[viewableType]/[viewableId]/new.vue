<template>
  <div>
    <page-header :title="$t('actions.addVideo')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <video-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import VideoForm from '~/components/videos/forms/VideoForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, VideoForm },

  head () {
    return {
      title: this.$t('meta.videos.viewable.new.title')
    }
  }
}
</script>
