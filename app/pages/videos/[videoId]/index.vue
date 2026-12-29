<template>
  <div>
    <page-header
      :title="$t('meta.videos.video.title')"
      :back-to="video?.viewable?.app_path"
    />
    <v-container class="common-page-container">
      <v-sheet class="pa-4 rounded">
        <v-skeleton-loader
          v-if="!video"
          type="image"
        />
        <div v-else>
          <div v-html="video.iframe" />
          <div
            v-if="video.description"
            class="pa-4 mt-2 back-app-color rounded-sm"
          >
            <markdown-text
              v-if="video.description"
              :text="video.description"
            />
          </div>
          <v-row class="mt-2">
            <v-col cols="6" lg="6">
              <description-line
                :icon="mdiVideo"
                :item-title="$t('components.video.videoOf')"
                :item-value="video.viewable.name"
              />
            </v-col>
            <v-col cols="6" lg="3">
              <description-line
                :icon="mdiHeart"
                :item-title="$t('components.like.like')"
              >
                <template #content>
                  <like-btn
                    :likeable-id="video.id"
                    likeable-type="Video"
                    :initial-like-count="video.likes_count"
                  />
                </template>
              </description-line>
            </v-col>
            <v-col cols="12" lg="3">
              <description-line
                :icon="mdiAccount"
                :item-title="$t('components.video.postedBy')"
              >
                <template #content>
                  <nuxt-link
                    :to="video.creator.app_path"
                    aria-haspopup="dialog"
                    @click.capture="previewLinkClick($event, 'user', video.creator.uuid)"
                  >
                    {{ video.creator.first_name }}
                  </nuxt-link>
                </template>
              </description-line>
            </v-col>
            <v-col
              v-if="$auth.loggedIn"
              cols="12"
              class="text-right"
            >
              <v-btn
                :to="`/reports/Video/${video.id}/new?redirect_to=${$route.fullPath}`"
                :title="$t('actions.reportProblem')"
                variant="outlined"
                icon
              >
                <v-icon size="small">
                  {{ mdiFlag }}
                </v-icon>
              </v-btn>
              <v-btn
                v-if="video.creator.uuid === $auth.user.uuid"
                variant="outlined"
                :to="`${video.app_path}/edit?redirect_to=${$route.fullPath}`"
              >
                {{ $t('actions.edit') }}
              </v-btn>
              <v-btn
                v-if="video.creator.uuid === $auth.user.uuid"
                variant="outlined"
                :loading="deletingVideo"
                @click.stop="deleteVideo()"
              >
                {{ $t('actions.delete') }}
              </v-btn>
            </v-col>
          </v-row>
        </div>
      </v-sheet>
    </v-container>
  </div>
</template>

<script>
import { mdiVideo, mdiHeart, mdiAccount, mdiFlag } from '@mdi/js'
import { VideoConcern } from '~/concerns/VideoConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'
import DescriptionLine from '~/components/ui/DescriptionLine'
import LikeBtn from '~/components/forms/LikeBtn'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'
const MarkdownText = defineAsyncComponent(() => import('~/components/ui/MarkdownText'))

export default {
  components: {
    PageHeader,
    LikeBtn,
    DescriptionLine,
    MarkdownText
  },
  mixins: [VideoConcern, PreviewDialogHelpers],

  setup () {
    return {
      mdiVideo,
      mdiHeart,
      mdiAccount,
      mdiFlag
    }
  },

  data () {
    return {
      deletingVideo: false
    }
  },

  head () {
    return {
      title: this.$t('meta.videos.video.title')
    }
  },

  methods: {
    deleteVideo () {
      if (confirm(this.$t('actions.areYouSur'))) {
        this.deletingVideo = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/videos/${this.video.id}`)
          .then(() => {
            this.$backStack.leaveDeleted('/', 'videoId')
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'video')
            this.deletingVideo = false
          })
      }
    }
  }
}
</script>
