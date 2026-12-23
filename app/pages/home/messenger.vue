<template>
  <div class="messenger-page d-flex flex-column">
    <page-header
      class="flex-shrink-0"
      :class="rightPanelOpened ? 'd-none d-md-block' : null"
      :title="$t('components.layout.appBar.user.messenger')"
      back-to="/community"
      fluid-container
    />

    <div class="messenger-layout d-flex flex-grow-1">
      <!-- Left column: conversation list (hidden on mobile when a conversation is open) -->
      <div
        class="messenger-conversations-col bg-surface border-right flex-column"
        :class="rightPanelOpened ? 'd-none d-md-flex' : 'd-flex'"
      >
        <div v-if="loadingConversations" class="px-2">
          <v-skeleton-loader
            v-for="index in 3"
            :key="`conversation-${index}`"
            class="mt-3"
            type="list-item-avatar-two-line"
          />
        </div>
        <conversation-list
          v-else
          class="flex-grow-1"
          :user="currentUser"
          :conversations="conversations"
        />

        <!-- New conversation -->
        <div class="messenger-new-conversation bg-surface pa-2">
          <v-btn
            block
            size="large"
            color="community"
            variant="outlined"
            to="/home/messenger/new"
            :prepend-icon="mdiPencil"
          >
            {{ $t('actions.newConversation') }}
          </v-btn>
        </div>
      </div>

      <!-- Right column: messages (hidden on mobile until a conversation is open) -->
      <div
        class="messenger-messages-col flex-grow-1"
        :class="rightPanelOpened ? 'd-flex' : 'd-none d-md-flex'"
      >
        <nuxt-page :page-key="$route.fullPath" :user="currentUser" />
      </div>
    </div>
  </div>
</template>

<script>
import { mdiPencil } from '@mdi/js'
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import ConversationList from '~/components/messengers/ConversationsList'
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, ConversationList },
  mixins: [CurrentUserConcern],

  setup () {
    return {
      mdiPencil
    }
  },

  data () {
    return {
      loadingConversations: true,
      conversations: []
    }
  },

  head () {
    return {
      title: this.$t('meta.home.messenger.title')
    }
  },

  computed: {
    // A sub-page (conversation or new conversation) is displayed in the right column
    rightPanelOpened () {
      return this.$route.path.replace(/\/$/, '') !== '/home/messenger'
    }
  },

  mounted () {
    this.getConversations()
  },

  methods: {
    getConversations () {
      this.loadingConversations = true
      new OblykApi(this.$axios, this.$auth)
        .get('/conversations')
        .then((resp) => {
          this.conversations = resp.data
        })
        .finally(() => {
          this.loadingConversations = false
        })
    }
  }
}
</script>

<style lang="scss" scoped>
/* Screen height minus the Vuetify bars (top and bottom): only the columns scroll */
.messenger-page {
  height: calc(100dvh - var(--v-layout-top) - var(--v-layout-bottom));
  overflow: hidden;

  /* The page header is sticky (top = app bar): since the page does not scroll, it would stay shifted over the columns */
  :deep(.page-header-sheet) {
    position: static;
  }
}

/* The columns take the remaining height below the page header */
.messenger-layout {
  min-height: 0;
  overflow: hidden;
}

.messenger-conversations-col {
  width: 300px;
  flex: 0 0 300px;
  overflow-y: auto;
  overflow-x: hidden;
  /* On mobile: the list takes the full width, without border */
  @media (max-width: 959.98px) {
    width: 100%;
    flex: 1 1 auto;
    border-right-width: 0;
  }
}

.messenger-new-conversation {
  position: sticky;
  bottom: 0;
  margin-top: auto;
}

.messenger-messages-col {
  position: relative;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
}
</style>
