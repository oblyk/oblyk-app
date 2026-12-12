<template>
  <div
    ref="conversationMessageList"
    class="conversation-page full-height d-flex flex-column px-2 px-md-4"
  >
    <!-- En-tête : participants -->
    <div class="conversation-header back-app-color pt-2 pt-md-3 pb-2">
      <v-card class="rounded-pill d-flex align-center pa-1 pr-4" elevation="0">
        <v-btn
          icon
          variant="text"
          class="d-md-none mr-2"
          to="/home/messenger"
          :title="$t('components.messenger.backToConversations')"
        >
          <v-icon color="primary">
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>
        <v-skeleton-loader
          v-if="loadingConversation"
          class="flex-grow-1 bg-transparent"
          type="list-item-avatar"
        />
        <div
          v-else-if="conversation"
          class="d-flex align-center overflow-x-auto conversation-participants"
        >
          <nuxt-link
            v-for="conversationUser in conversationUsers"
            :key="`user-${conversationUser.uuid}`"
            :to="conversationUser.app_path"
            aria-haspopup="dialog"
            class="d-flex align-center discrete-link flex-shrink-0 mr-4"
            @click.capture="previewLinkClick($event, 'user', conversationUser.uuid)"
          >
            <v-avatar size="40" class="mr-2">
              <v-img
                :src="imageVariant(conversationUser.attachments.avatar, { fit: 'crop', height: 80, width: 80 })"
                cover
              />
            </v-avatar>
            <span class="font-weight-bold text-no-wrap">
              {{ conversationUser.first_name }}
            </span>
          </nuxt-link>
        </div>
      </v-card>
    </div>

    <!-- Chargement de la conversation -->
    <div v-if="loadingConversation" class="flex-grow-1">
      <v-sheet class="mr-10 mt-4 pa-3 rounded">
        <v-skeleton-loader type="paragraph" />
      </v-sheet>
      <v-sheet class="ml-10 mt-4 pa-3 rounded">
        <v-skeleton-loader type="paragraph" />
      </v-sheet>
      <v-sheet class="mr-10 mt-4 pa-3 rounded">
        <v-skeleton-loader type="paragraph" />
      </v-sheet>
    </div>

    <!-- Conversation introuvable ou inaccessible -->
    <p
      v-else-if="!conversation"
      class="text-center text-disabled mt-4 mb-4"
    >
      {{ $t('components.messenger.conversationNotFound') }}
    </p>

    <template v-else>
      <!-- Liste des messages -->
      <div class="flex-grow-1 pt-2">
        <!-- Chargement des anciens messages -->
        <div
          v-if="!noMoreOlderMessage && !initialLoad"
          class="text-center"
        >
          <v-btn
            v-if="!loadingMoreMessage"
            v-intersect="onConversationTop"
            variant="text"
          >
            {{ $t('components.loadMore.loadMore') }}
          </v-btn>
          <spinner v-if="loadingMoreMessage" :full-height="false" />
        </div>

        <conversation-message-list
          v-if="!initialLoad"
          :conversation-messages="conversationMessages"
        />
        <p
          v-if="!loadingConversationMessages && conversationMessages.length === 0"
          class="text-center text-disabled mb-4"
        >
          {{ $t('components.messenger.messageEmpty', { name: conversationTitle }) }}
        </p>
      </div>

      <!-- Rédaction d'un message -->
      <div class="conversation-post-form back-app-color pt-2 pb-2 pb-md-3">
        <v-card class="pa-3" elevation="0">
          <conversation-message-form :conversation="conversation" />
        </v-card>
      </div>
    </template>
  </div>
</template>

<script>
import { mdiArrowLeft } from '@mdi/js'
import { ConversationConcern } from '~/concerns/ConversationConcern'
import Spinner from '~/components/layouts/Spiner.vue'
import ConversationMessageForm from '~/components/messengers/forms/ConversationMessageForm.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ConversationMessageList from '~/components/messengers/ConversationMessageList.vue'
import { DateHelpers } from '~/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

definePageMeta({ middleware: ['auth'] })

export default {
  components: {
    ConversationMessageList,
    ConversationMessageForm,
    Spinner
  },
  mixins: [
    ConversationConcern,
    DateHelpers,
    ImageVariantHelpers,
    PreviewDialogHelpers
  ],
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiArrowLeft
    }
  },

  data () {
    return {
      noMoreOlderMessage: false,
      loadingMoreMessage: false,
      oldestMessageDate: null,
      initialLoad: true,
      conversationMessages: [],
      loadingConversationMessages: true,
      previousScrollHeightMinusScrollTop: 0
    }
  },

  head () {
    return {
      title: this.$t('meta.home.messenger.conversation.title', { name: this.conversationTitle })
    }
  },

  computed: {
    conversationTitle () {
      const title = []
      for (const user of this.conversation?.conversation_users || []) {
        if (this.$auth.user.uuid !== user.uuid) {
          title.push(user.first_name)
        }
      }
      return title.join(', ')
    },

    conversationUsers () {
      const users = []
      for (const user of this.conversation?.conversation_users || []) {
        if (this.$auth.user.uuid !== user.uuid) {
          users.push(user)
        }
      }
      return users
    }
  },

  watch: {
    conversationMessages () {
      const messageCount = this.conversationMessages.length
      if (messageCount > 0) {
        this.oldestMessageDate = this.conversationMessages[0].posted_at
      }
    }
  },

  mounted () {
    this.$bus.on('scrollToBottomConversation', () => {
      this.scrollToBottom()
    })
    this.getMessages()
    this.cableConversationSubscribe()
  },

  beforeUnmount () {
    this.cableConversationUnsubscribe()
    if (this.conversation) {
      new OblykApi(this.$axios, this.$auth).post(`/conversations/${this.conversation.id}/read`)
    }
    this.$bus.off('scrollToBottomConversation')
  },

  methods: {
    cableConversationSubscribe () {
      this.$cable.subscribe(
        {
          channel: 'ConversationChannel',
          conversation_id: this.$route.params.conversationId
        }
      )
    },

    cableConversationUnsubscribe () {
      this.$cable.unsubscribe('ConversationChannel')
    },

    getMessages () {
      if (!this.initialLoad) { this.recordScrollPosition() }
      this.loadingConversationMessages = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/conversations/${this.$route.params.conversationId}/conversation_messages`, {
          older_than: this.oldestMessageDate
        })
        .then((resp) => {
          if (resp.data.length < 25) { this.noMoreOlderMessage = true }
          this.conversationMessages.unshift(...resp.data)
        })
        .catch(() => {
          this.noMoreOlderMessage = true
        })
        .finally(() => {
          this.loadingConversationMessages = false
          this.initialLoad = false
          if (!this.initialLoad) { this.restoreScrollPosition() }
          this.loadingMoreMessage = false
        })
    },

    scrollToBottom () {
      const list = this.$refs.conversationMessageList
      list.scrollTo(0, list.scrollHeight)
    },

    recordScrollPosition () {
      const list = this.$refs.conversationMessageList
      if (typeof list === 'undefined') { return }
      this.previousScrollHeightMinusScrollTop = list.scrollHeight - list.scrollTop
    },

    restoreScrollPosition () {
      const list = this.$refs.conversationMessageList
      if (typeof list === 'undefined') { return }
      list.scrollTop = list.scrollHeight - this.previousScrollHeightMinusScrollTop - 60
    },

    onConversationTop (isIntersecting) {
      if (
        isIntersecting &&
        !this.noMoreOlderMessage &&
        !this.loadingMoreMessage
      ) {
        this.loadMoreOlderMessage()
      }
    },

    loadMoreOlderMessage () {
      this.loadingMoreMessage = true
      this.getMessages()
    }
  }
}
</script>

<style lang="scss">
/* La page entière défile : l'en-tête et le formulaire restent collés en haut et en bas */
.conversation-page {
  overflow-y: auto;
  overflow-x: hidden;

  .conversation-header {
    position: sticky;
    top: 0;
    z-index: 2;
  }

  .conversation-participants {
    scrollbar-width: none;
  }

  .conversation-post-form {
    position: sticky;
    bottom: 0;
    z-index: 2;
  }
}

.v-theme--dark {
  .conversation-message {
    &.my-message { background-color: rgb(var(--v-theme-surface)); }
    &.other-message { background-color: rgb(60, 60, 60); }
  }
}

.v-theme--light {
  .conversation-message {
    &.my-message { background-color: rgb(var(--v-theme-surface)); }
    &.other-message { background-color: rgb(40,40,40); }
  }
}
</style>
