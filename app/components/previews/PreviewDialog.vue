<template>
  <down-to-close-dialog
    ref="downToCloseDialog"
    v-model="dialog"
    class="preview-dialog-overlay"
    :width="700"
    padding-x="px-0"
    :loading="loading"
    :environment="environment"
    :close-callback="closePreview"
  >
    <component
      :is="preview.component"
      v-if="preview"
      :key="`${type}:${resourceId}`"
      v-bind="{ [preview.prop]: resourceId }"
      @loaded="loading = false"
      @error="previewError"
    />
  </down-to-close-dialog>
</template>

<script>
import DownToCloseDialog from '~/components/ui/DownToCloseDialog'

// Types d'aperçu : ?preview_dialog=<type>:<id>
// - component : contenu affiché, chargé seulement au premier aperçu de ce type. Il charge lui-même
//   sa ressource, puis émet `loaded` (ou `error` en cas d'échec)
// - prop : nom de la prop qui reçoit l'id
// - model : nom du modèle pour les messages d'erreur de l'API (models.<model>.* dans les traductions)
// - environment : couleur du logo de chargement (outdoor, indoor, community)
const PREVIEWS = {
  crag_route: {
    component: defineAsyncComponent(() => import('~/components/cragRoutes/CragRoutePreview')),
    prop: 'cragRouteId',
    model: 'cragRoute',
    environment: 'outdoor'
  },
  crag: {
    component: defineAsyncComponent(() => import('~/components/crags/CragPreview')),
    prop: 'cragId',
    model: 'crag',
    environment: 'outdoor'
  },
  gym: {
    component: defineAsyncComponent(() => import('~/components/gyms/GymPreview')),
    prop: 'gymId',
    model: 'gym',
    environment: 'indoor'
  },
  guide_book_paper: {
    component: defineAsyncComponent(() => import('~/components/guideBookPapers/GuideBookPaperPreview')),
    prop: 'guideBookPaperId',
    model: 'guideBookPaper',
    environment: 'outdoor'
  },
  user: {
    component: defineAsyncComponent(() => import('~/components/users/UserPreview')),
    prop: 'userId',
    model: 'user',
    environment: 'community'
  }
}

export default {
  name: 'PreviewDialog',
  components: { DownToCloseDialog },

  data () {
    return {
      dialog: false,
      loading: true,
      type: null,
      resourceId: null
    }
  },

  computed: {
    previewDialogQuery () {
      return this.$route.query.preview_dialog
    },

    preview () {
      return PREVIEWS[this.type] || null
    },

    environment () {
      return this.preview?.environment || 'outdoor'
    }
  },

  watch: {
    previewDialogQuery () {
      this.syncWithQuery()
    }
  },

  created () {
    // Path of the page the preview was opened on
    this.openedPath = null
  },

  mounted () {
    // Lien direct ou rechargement de page avec ?preview_dialog=…
    this.syncWithQuery()
  },

  methods: {
    syncWithQuery () {
      const [type, id] = (this.previewDialogQuery || '').split(':')
      if (!PREVIEWS[type] || !id) {
        // Navigation to another page (e.g. "Open" button of the preview): close at once so that Vuetify
        // restores the scroll position of the previous page before the router scrolls the new one to the top
        if (this.dialog && this.$route.path !== this.openedPath) {
          this.$refs.downToCloseDialog?.hide(false, true)
        }
        this.dialog = false
        return
      }

      // Nouvelle ressource, ou réouverture (le contenu a été démonté à la fermeture et se recharge)
      if (!this.dialog || type !== this.type || id !== this.resourceId) {
        this.loading = true
      }
      this.type = type
      this.resourceId = id
      this.openedPath = this.$route.path
      this.dialog = true
    },

    previewError (err) {
      this.$bus.emit('alertFromApiError', err, this.preview.model)
      this.closePreview()
    },

    // Fermeture par l'utilisateur (glissement vers le bas, clic à côté) : on retire ?preview_dialog de l'URL
    closePreview () {
      this.dialog = false
      if (!this.previewDialogQuery) { return }

      const query = { ...this.$route.query }
      delete query.preview_dialog
      const target = this.$router.resolve({ path: this.$route.path, query, hash: this.$route.hash }).fullPath

      // Autre fenêtre ouverte sous l'aperçu (lightbox, liste des croix…) : Vuetify ferme la fenêtre du dessus sur un retour
      // arrière et annule la navigation. L'aperçu étant déjà masqué, c'est cette fenêtre qui se fermerait et ?preview_dialog
      // reviendrait dans l'URL : on remplace donc l'URL (le retour arrière suivant fermera cette fenêtre, comme attendu).
      const otherOverlayOpen = [...document.querySelectorAll('.v-overlay--active')]
        .some(el => !el.classList.contains('preview-dialog-overlay'))

      // L'aperçu a été ouvert par un push depuis la même page : on revient en arrière pour garder un historique propre.
      // Sinon (lien partagé, rechargement), on remplace l'URL : un retour arrière quitterait la page.
      if (!otherOverlayOpen && window.history.state?.back === target) {
        this.$router.back()
      } else {
        this.$router.replace(target)
      }
    }
  }
}
</script>
