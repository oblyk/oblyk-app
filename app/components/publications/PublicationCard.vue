<template>
  <v-sheet
    ref="publicationCard"
    class="mb-1 rounded pb-1"
    :class="bordered ? 'border' : null"
    max-width="430px"
  >
    <div class="px-2 pt-2">
      <!-- PUBLICATION TEXT -->
      <div class="d-flex">
        <div class="d-flex align-center">
          <v-badge
            :model-value="$auth.loggedIn && !publication.viewed && !publication.draft"
            color="red"
            dot
          >
            <v-avatar
              size="28"
              class="mr-1"
              :tile="publication.publishable_type === 'GuideBookPaper'"
            >
              <v-img
                :src="imageVariant(publication.publishable.attachments.avatar, { fit: 'scale-down', width: 100, height: 100 })"
                :cover="!(publication.publishable_type === 'GuideBookPaper')"
              />
            </v-avatar>
          </v-badge>
          <div class="d-flex flex-column ml-2">
            <nuxt-link
              :to="publication.publishable.app_path"
              class="discrete-link"
              :class="publication.viewed ? null : 'font-weight-bold text-blue'"
            >
              {{ publication.publishable.name }}
            </nuxt-link>
            <div class="mt-n2 space-separated">
              <small
                class="text-disabled"
                :title="humanizeDate(publication.published_at || publication.last_updated_at, 'DATETIME_MED')"
              >
                {{ dateFromNow(publication.published_at || publication.last_updated_at) }}
              </small>
              <small
                v-if="publication.publishable_type !== 'Gym' && publication.author !== null && (!publication.generated || publication.publishable_subject === 'new_photo')"
                class="text-disabled"
              >
                {{ $t('common.by').toLowerCase() }}
                <nuxt-link
                  :to="publication.author.app_path"
                  :aria-haspopup="embed ? undefined : 'dialog'"
                  @click.capture="authorLinkClick"
                >
                  {{ publication.author.name }}
                </nuxt-link>
              </small>
            </div>
          </div>
        </div>
        <div class="ml-auto">
          <v-menu>
            <template #activator="{ props }">
              <v-btn
                icon
                size="40"
                variant="text"
                :loading="loadingAction"
                v-bind="props"
              >
                <v-icon>
                  {{ mdiDotsVertical }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item
                :disabled="!published"
                @click.stop="share"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiShareVariant }}
                  </v-icon>
                </template>
                <div :class="copied ? 'text-green font-weight-bold' : null">
                  <div v-text="copied ? `${$t('common.copiedLink')} !` : $t('actions.share')" />
                </div>
              </v-list-item>
              <v-list-item
                :disabled="!published"
                @click="openIframeModal"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiXml }}
                  </v-icon>
                </template>
                  {{ $t('actions.addToMyWebsite') }}
              </v-list-item>
              <v-list-item
                :disabled="!published"
                :to="`/reports/Publication/${publication.id}/new?redirect_to=${$route.fullPath}`"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiFlag }}
                  </v-icon>
                </template>
                  {{ $t('actions.reportProblem') }}
              </v-list-item>

              <!-- USER OR GYM ADMIN ZONE -->
              <div v-if="canEdit && !embed">
                <v-divider />
                <v-list-subheader>
                  {{ $t('common.edition') }}
                </v-list-subheader>
                <v-list-item :to="editLink">
                  <template #prepend>
                    <v-icon>
                      {{ mdiPencil }}
                    </v-icon>
                  </template>
                    {{ $t('actions.edit') }}
                </v-list-item>
                <v-list-item @click="deletePublication">
                  <template #prepend>
                    <v-icon color="red">
                      {{ mdiTrashCan }}
                    </v-icon>
                  </template>
                  <div class="text-red">
                    {{ $t('actions.delete') }}
                  </div>
                </v-list-item>
              </div>
            </v-list>
          </v-menu>
        </div>
      </div>

      <!-- PHOTO CONTENT -->
      <publication-attachment-photos :publication="publication" />

      <!-- VIDEO CONTENT -->
      <publication-attachment-videos :publication="publication" />

      <!-- TEXT CONTENT -->
      <div
        v-if="publication.body"
        class="py-1"
      >
        <markdown-text
          :text="publication.body"
          :truncate="500"
        />
      </div>

      <!-- GENERATED PUBLICATION -->
      <div v-if="publication.generated">
        <!-- ALERT IF IS GENERATED PUBLICATION -->
        <publication-card-alert
          v-if="publication.publishable_type !== 'Article' && publication.publishable_subject !== 'new_alert'"
          :publication="publication"
        />

        <!-- DESCRIPTION FOR ARTICLE -->
        <div v-if="publication.publishable_type === 'Article'">
          {{ publication.publishable.description }}
          <div class="text-right py-1">
            <v-btn
              :to="publication.publishable.app_path"
              variant="outlined"
              size="small"
            >
              {{ $t('actions.readMore') }}
            </v-btn>
          </div>
        </div>
      </div>

      <!-- ATTACHMENTS -->
      <div v-if="bottomAttachmentsCount">
        <publication-attachment-list
          v-if="!publication.generated || bottomAttachmentsCount <= 3 || showAttachments"
          :publication="publication"
          class="my-1"
        />
        <div
          v-else
          class="text-center mt-2"
        >
          <v-btn
            variant="outlined"
            block
            @click="showAttachments = !showAttachments"
          >
            {{ $t('actions.see') }}
          </v-btn>
        </div>
      </div>

      <!-- DRAFT EDITION -->
      <div
        v-if="!published"
        class="pb-2"
      >
        <v-btn
          variant="text"
          block
          class="v-btn--active"
          color="amber"
          :to="editLink"
        >
          {{ $t('actions.editDraft') }}
        </v-btn>
        <p class="py-1" style="line-height: 1em">
          <small class="text-disabled">
            {{ $t('components.publication.autoRemove') }}
          </small>
        </p>
      </div>
    </div>

    <!-- COMMENTS AND LIKES BTN -->
    <div
      v-if="published && !publication.generated"
      class="px-1 d-flex align-center"
    >
      <v-btn
        v-if="embed"
        :to="publication.app_path"
        variant="text"
      >
        {{ publication.likes_count || null }}
        <v-icon end>
          {{ mdiHeartOutline }}
        </v-icon>
      </v-btn>
      <like-btn
        v-else
        :likeable-id="publication.id"
        likeable-type="Publication"
        :small="false"
        icon-size="18"
        :initial-like-count="publication.likes_count || null"
      />
      <v-btn
        variant="text"
        :to="embed ? publication.app_path : null"
        @click="openComments"
      >
        {{ publication.comments_count || null }}
        <v-icon
          :class="publication.comments_count > 0 ? 'ml-2' : null"
          size="18"
        >
          {{ mdiCommentOutline }}
        </v-icon>
      </v-btn>
      <a
        v-if="embed"
        class="ml-auto mr-2 discrete-link"
        :href="embedHref"
      >
        <img
          src="/svg/logo-title-black.svg"
          alt="logo d'Oblyk"
          height="18"
        >
      </a>
    </div>

    <!-- COMMENTS -->
    <div
      v-if="showComments"
      class="border-top pb-2 publication-comment-part"
    >
      <comment-list
        :commentable-id="publication.id"
        commentable-type="Publication"
        m-top-no-comment="mt-4"
        add-comment-translate-key="actions.writeComment"
      />
    </div>

    <!-- SHARE MODALE -->
    <v-dialog
      v-model="iframeDialog"
      max-width="500"
    >
      <v-card>
        <v-card-title>
          {{ $t('actions.addToMyWebsite') }}
        </v-card-title>
        <div class="px-4 pt-4">
          <v-textarea
            v-model="iframeCode"
            variant="outlined"
            hide-details
            :label="$t('common.iframeCodeToCopy')"
          />
        </div>
        <v-card-actions>
          <v-btn
            class="ml-auto"
            variant="text"
            @click="iframeDialog = false"
          >
            {{ $t('actions.close') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-sheet>
</template>
<script>
import {
  mdiPencil,
  mdiTrashCan,
  mdiDotsVertical,
  mdiHeartOutline,
  mdiCommentOutline,
  mdiShareOutline,
  mdiContentCopy,
  mdiXml,
  mdiShareVariant,
  mdiFlag
} from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'
import { DateHelpers } from '~/mixins/DateHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import MarkdownText from '~/components/ui/MarkdownText'
import CommentList from '~/components/comments/CommentList'
import LikeBtn from '~/components/forms/LikeBtn'
import PublicationAttachmentList from '~/components/publications/PublicationAttachmentList'
import PublicationCardAlert from '~/components/publications/PublicationCardAlert'
import PublicationAttachmentPhotos from '~/components/publications/PublicationAttachmentPhotos'
import PublicationAttachmentVideos from '~/components/publications/PublicationAttachmentVideos'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  name: 'PublicationCard',
  components: {
    PublicationAttachmentVideos,
    PublicationAttachmentPhotos,
    PublicationCardAlert,
    PublicationAttachmentList,
    LikeBtn,
    CommentList,
    MarkdownText
  },
  mixins: [DateHelpers, ImageVariantHelpers, PreviewDialogHelpers],
  props: {
    publication: {
      type: Object,
      required: true
    },
    deleteCallback: {
      type: Function,
      default: null
    },
    oblykLogo: {
      type: Boolean,
      default: false
    },
    embed: {
      type: Boolean,
      default: false
    },
    bordered: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiPencil,
      mdiTrashCan,
      mdiDotsVertical,
      mdiHeartOutline,
      mdiCommentOutline,
      mdiShareOutline,
      mdiContentCopy,
      mdiXml,
      mdiShareVariant,
      mdiFlag
    }
  },

  data () {
    return {
      loadingAction: false,
      showComments: false,
      iframeDialog: false,
      iframeCode: null,
      title: `Publication de ${this.publication.publishable.name}`,
      url: `${AppEnv.appUrl}/publications/${this.publication.id}`,
      embedHref: `${AppEnv.appUrl}${this.publication.publishable.app_path}/publications`,
      copied: false,
      showAttachments: false
    }
  },

  computed: {
    published () {
      return this.publication.published_at !== null
    },

    canEdit () {
      if (!this.$auth.loggedIn) {
        return false
      }

      if (this.publication.publishable_type === 'Gym') {
        return this.$auth.user.administered_gyms.map(gym => gym.id).includes(this.publication.publishable_id)
      } else if (this.publication.author !== null) {
        return this.publication.author.uuid === this.$auth.user.uuid
      } else {
        return false
      }
    },

    editLink () {
      if (this.publication.publishable_type === 'User') {
        return `/home/publications/${this.publication.id}/edit`
      } else {
        return `${this.publication.publishable.app_path}/publications/${this.publication.id}/edit`
      }
    },

    bottomAttachmentsCount () {
      let count = 0
      for (const attachmentType in this.publication.attachable_types_count) {
        if (['Photo', 'Video'].includes(attachmentType)) {
          continue
        }
        count += this.publication.attachable_types_count[attachmentType]
      }
      return count
    }
  },

  methods: {
    deletePublication () {
      if (confirm('Êtes vous sûr de vouloir supprimer cette publication ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/publications/${this.publication.id}`)
          .then((resp) => {
            if (this.deleteCallback) {
              this.deleteCallback(resp.data)
            }
          })
          .finally(() => {
            this.loadingAction = false
          })
      }
    },

    authorLinkClick (event) {
      if (this.embed) { return }
      this.previewLinkClick(event, 'user', this.publication.author.uuid)
    },

    openComments () {
      this.showComments = !this.showComments
    },

    openIframeModal () {
      const card = this.$refs.publicationCard.$el
      const comments = card.querySelector('.publication-comment-part')
      const height = card.clientHeight - (comments?.clientHeight || 0)
      const iframe = document.createElement('iframe')
      iframe.src = `${AppEnv.appUrl}/embed/publications/${this.publication.id}`
      iframe.title = `Message posté sur Oblyk par ${this.publication.publishable.name}`
      iframe.width = '430'
      iframe.height = height.toString()
      iframe.loading = 'lazy'
      iframe.style = 'border: none;'
      this.iframeCode = iframe.outerHTML
      this.iframeDialog = true
    },

    share () {
      const title = this.title
      const url = this.url
      try {
        if (navigator.canShare({ title, url })) {
          navigator.share({ title, url })
        } else {
          this.copyToClipboard()
        }
      } catch (err) {
        this.copyToClipboard()
      }
    },

    copyToClipboard () {
      navigator
        .clipboard
        .writeText(this.url)
        .then(() => {
          this.copied = true
          setTimeout(() => { this.copied = false }, 2000)
        })
    }
  }
}
</script>
