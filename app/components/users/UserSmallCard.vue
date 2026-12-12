<template>
  <div>
    <v-card
      link
      flat
      class="hoverable-card"
      :class="bordered ? 'border' : ''"
      :to="linkable ? user.app_path : null"
      :aria-haspopup="linkable ? 'dialog' : undefined"
      @click.capture="openUserPreview"
      @click="callback ? callback(user) : null"
    >
      <v-list-item lines="two">
        <template #prepend>
          <v-avatar :size="small ? 40 : 70" :class="small ? 'mt-1 mb-1' : ''">
            <v-avatar
              color="grey"
              :size="small ? 40 : 70"
              tile
            >
              <v-img :src="imageVariant(user.attachments.avatar, { fit: 'crop', width: 100, height: 100 })" cover />
            </v-avatar>
          </v-avatar>
        </template>
        <div :class="small ? 'pt-0 pb-0' : ''">
          <v-list-item-title class="font-weight-bold">
            <span class="vertical-align-middle">
              {{ user.full_name }}
            </span>
          </v-list-item-title>
          <v-list-item-subtitle>
            @{{ user.slug_name }}
          </v-list-item-subtitle>
        </div>
        <template #append>
          <v-list-item-action
            v-if="subscribable"
          >
            <subscribe-btn
              subscribe-type="User"
              :subscribe-id="user.id"
              :unfollowed-icon="mdiAccountOutline"
              :followed-icon="mdiAccount"
              followed-color="primary"
              subscribe-label="actions.follow"
              unsubscribe-label="actions.followed"
              small
              large
            />
          </v-list-item-action>
        </template>
      </v-list-item>
    </v-card>
  </div>
</template>

<script>
import { mdiAccountOutline, mdiAccount } from '@mdi/js'
import SubscribeBtn from '@/components/forms/SubscribeBtn'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

export default {
  name: 'UserSmallCard',
  components: { SubscribeBtn },
  mixins: [ImageVariantHelpers, PreviewDialogHelpers],
  props: {
    user: {
      type: Object,
      required: true
    },
    linkable: {
      type: Boolean,
      required: false,
      default: true
    },
    subscribable: {
      type: Boolean,
      default: true
    },
    small: {
      type: Boolean,
      default: false
    },
    callback: {
      type: Function,
      default: null
    },
    bordered: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiAccountOutline,
      mdiAccount
    }
  },

  methods: {
    // Vrai lien vers le profil ; un clic simple ouvre l'aperçu (intercepté en capture, avant la navigation).
    // Un clic sur un bouton de la carte (« Suivre ») est laissé à ce bouton
    openUserPreview (event) {
      if (!this.linkable || event.target.closest('.v-btn')) { return }
      this.previewLinkClick(event, 'user', this.user.uuid)
    }
  }
}
</script>
