<template>
  <div>
    <page-header :title="$t('meta.videos.viewable.video.edit.title')" />
    <spinner v-if="loadingVideo" />

    <v-container v-if="!loadingVideo">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <video-form
            :video="video"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import VideoForm from '~/components/videos/forms/VideoForm'
import { VideoConcern } from '~/concerns/VideoConcern'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, VideoForm, Spinner },
  mixins: [VideoConcern],

  head () {
    return {
      title: this.$t('meta.videos.viewable.video.edit.title')
    }
  }
}
</script>
