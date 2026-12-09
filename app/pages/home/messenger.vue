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
      <!-- Colonne de gauche : liste des conversations (masquée sur mobile quand une conversation est ouverte) -->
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

        <!-- Nouvelle conversation -->
        <div class="messenger-new-conversation bg-surface pa-2">
          <v-btn
            block
            size="large"
            color="#007b8b"
            variant="outlined"
            to="/home/messenger/new"
            :prepend-icon="mdiPencil"
          >
            {{ $t('actions.newConversation') }}
          </v-btn>
        </div>
      </div>

      <!-- Colonne de droite : messages (masquée sur mobile tant qu'aucune conversation n'est ouverte) -->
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

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ma messagerie'
      },
      en: {
        metaTitle: 'My messenger'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  computed: {
    // Une sous-page (conversation ou nouvelle conversation) est affichée dans la colonne de droite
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
/* Hauteur de l'écran moins les barres de Vuetify (haut et bas) : seules les colonnes défilent */
.messenger-page {
  height: calc(100dvh - var(--v-layout-top) - var(--v-layout-bottom));
  overflow: hidden;

  /* L'en-tête de page est collant (top = barre du haut) : la page ne défilant pas, il resterait décalé sur les colonnes */
  :deep(.page-header-sheet) {
    position: static;
  }
}

/* Les colonnes prennent la hauteur restante sous l'en-tête de page */
.messenger-layout {
  min-height: 0;
  overflow: hidden;
}

.messenger-conversations-col {
  width: 300px;
  flex: 0 0 300px;
  overflow-y: auto;
  overflow-x: hidden;
  /* Sur mobile : la liste prend toute la largeur, sans bordure */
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
