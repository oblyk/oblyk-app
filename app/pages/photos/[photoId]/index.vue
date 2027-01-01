<template>
  <div>
    <page-header
      :title="$t('meta.photos.photo.title')"
      :back-to="photo?.illustrable?.app_path"
    />
    <v-container class="common-page-container">
      <v-sheet class="pa-4 rounded">
        <v-skeleton-loader
          v-if="!photo"
          type="image"
        />
        <div v-else>
          <v-img
            class="rounded-sm"
            :src="imageVariant(photo.attachments.picture, { fit: 'scale-down', height: 1920, width: 1920 })"
            :lazy-src="imageVariant(photo.attachments.picture, { fit: 'scale-down', height: 720, width: 720 })"
            cover
          >
            <template #placeholder>
              <v-row
                class="fill-height align-center justify-center"
              >
                <v-progress-circular
                  indeterminate
                  color="grey-lighten-5"
                />
              </v-row>
            </template>
          </v-img>
          <div
            v-if="photo.description"
            class="pa-4 mt-2 back-app-color rounded-sm"
          >
            <markdown-text
              v-if="photo.description"
              :text="photo.description"
            />
          </div>
          <v-row class="mt-2">
            <v-col cols="6" lg="6">
              <description-line
                :icon="mdiCamera"
                :item-title="$t('components.photo.photoOf')"
                :item-value="photo.illustrable.name"
              />
            </v-col>
            <v-col cols="6" lg="3">
              <description-line
                :icon="mdiHeart"
                :item-title="$t('components.like.like')"
              >
                <template #content>
                  <like-btn
                    :likeable-id="photo.id"
                    likeable-type="Photo"
                    :initial-like-count="photo.likes_count"
                  />
                </template>
              </description-line>
            </v-col>
            <v-col cols="12" lg="3">
              <description-line
                :icon="mdiAccount"
                :item-title="$t('components.photo.postedBy')"
              >
                <template #content>
                  <nuxt-link
                    v-if="photo.user"
                    :to="photo.user.app_path"
                    aria-haspopup="dialog"
                    @click.capture="previewLinkClick($event, 'user', photo.user.uuid)"
                  >
                    {{ photo.user.first_name }}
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
                :to="`/reports/Photo/${photo.id}/new?redirect_to=${$route.fullPath}`"
                :title="$t('actions.reportProblem')"
                variant="outlined"
                icon
              >
                <v-icon size="small">
                  {{ mdiFlag }}
                </v-icon>
              </v-btn>
              <v-btn
                v-if="photo.user?.uuid === $auth.user.uuid"
                variant="outlined"
                :to="`/photos/${photo.illustrable.type}/${photo.illustrable.id}/${photo.id}/edit?redirect_to=${$route.fullPath}`"
              >
                {{ $t('actions.edit') }}
              </v-btn>
              <v-btn
                v-if="photo.user?.uuid === $auth.user.uuid"
                variant="outlined"
                :loading="deletingPhoto"
                @click.stop="deletePhoto()"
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
import { mdiCamera, mdiHeart, mdiFlag, mdiAccount } from '@mdi/js'
import { PhotoConcern, usePhotoConcern } from '~/concerns/PhotoConcern'
import PageHeader from '~/components/layouts/PageHeader'
import DescriptionLine from '~/components/ui/DescriptionLine.vue'
import LikeBtn from '~/components/forms/LikeBtn.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'
const MarkdownText = defineAsyncComponent(() => import('~/components/ui/MarkdownText'))

export default {
  components: { PageHeader, LikeBtn, DescriptionLine, MarkdownText },
  mixins: [PhotoConcern, ImageVariantHelpers, PreviewDialogHelpers],

  setup () {
    return {
      ...usePhotoConcern(),
      mdiCamera,
      mdiHeart,
      mdiFlag,
      mdiAccount
    }
  },

  data () {
    return {
      deletingPhoto: false
    }
  },

  head () {
    return {
      title: this.$t('meta.photos.photo.title')
    }
  },

  methods: {
    deletePhoto () {
      if (confirm(this.$t('actions.areYouSur'))) {
        this.deletingPhoto = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/photos/${this.photo.id}`)
          .then(() => {
            this.$backStack.leaveDeleted('/', 'photoId')
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'photo')
            this.deletingPhoto = false
          })
      }
    }
  }
}
</script>
