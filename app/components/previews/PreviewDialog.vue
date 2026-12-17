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

// Preview types: ?preview_dialog=<type>:<id>
// - component: displayed content, loaded only on the first preview of this type. It loads its own
//   resource, then emits `loaded` (or `error` on failure)
// - prop: name of the prop that receives the id
// - model: model name for API error messages (models.<model>.* in translations)
// - environment: color of the loading logo (outdoor, indoor, community)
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
    // Direct link or page reload with ?preview_dialog=…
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

      // New resource, or reopening (the content was unmounted when closed and reloads)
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

    // Closed by the user (swipe down, click outside): remove ?preview_dialog from the URL
    closePreview () {
      this.dialog = false
      if (!this.previewDialogQuery) { return }

      const query = { ...this.$route.query }
      delete query.preview_dialog
      const target = this.$router.resolve({ path: this.$route.path, query, hash: this.$route.hash }).fullPath

      // Another overlay open under the preview (lightbox, ascent list…): on a back navigation, Vuetify closes the top
      // overlay and cancels the navigation. The preview being already hidden, that other overlay would close and
      // ?preview_dialog would come back in the URL: so the URL is replaced (the next back navigation closes that overlay).
      const otherOverlayOpen = [...document.querySelectorAll('.v-overlay--active')]
        .some(el => !el.classList.contains('preview-dialog-overlay'))

      // The preview was opened by a push from the same page: go back to keep a clean history.
      // Otherwise (shared link, reload), replace the URL: going back would leave the page.
      if (!otherOverlayOpen && window.history.state?.back === target) {
        this.$router.back()
      } else {
        this.$router.replace(target)
      }
    }
  }
}
</script>
