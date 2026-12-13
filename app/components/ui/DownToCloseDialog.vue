<template>
  <v-overlay
    ref="down-to-close-overlay"
    :model-value="overlay"
    class="down-to-close-overlay align-start"
    @click="close"
  >
    <div>
      <div
        v-intersect="topClose"
        class="down-to-close-intersect"
      />
      <v-sheet
        v-if="dialog"
        ref="down-to-close-sheet"
        :theme="!$vuetify.theme.current.dark ? 'light' : undefined"
        rounded
        class="pb-4 rounded-bs-0 rounded-be-0 mx-auto down-to-close-sheet"
        :class="paddingX"
        :style="`max-width: ${width}px;`"
        @click.stop
      >
        <div class="close-indicator text-center">
          <div />
        </div>
        <div
          v-if="loading"
          class="text-center pt-2 pb-4"
        >
          <animate-oblyk-logo
            animate
            :color="environment"
          />
        </div>
        <!-- Le contenu est monté pendant le chargement (il peut charger lui-même ses données), mais masqué.
             Pas de v-show : son display n'est appliqué qu'après le mounted des enfants, qui mesureraient alors 0 px
             (ex. panzoom du spray wall). La classe est posée pendant le rendu et garde de vraies dimensions. -->
        <div :class="{ 'down-to-close-content--loading': loading }">
          <slot />
        </div>
      </v-sheet>
    </div>
  </v-overlay>
</template>

<script>
// Feuille qui monte depuis le bas de l'écran et se ferme en la faisant glisser vers le bas.
// Le contenu défile dans .v-overlay__content : la feuille commence sous l'écran (margin-top: 100vh)
// et on la fait apparaître en faisant défiler ce conteneur ; revenir tout en haut la ferme.
// Tant que l'utilisateur n'a pas pris la main, la feuille suit la hauteur de son contenu
// (chargement terminé, composant asynchrone, images…) : aucun signal à envoyer depuis le parent.
import AnimateOblykLogo from '~/components/layouts/AnimateOblykLogo.vue'

// Espace (en px) laissé en haut quand la feuille est ouverte
const TOP_GAP = 50
// Distance (en px) parcourue par la feuille à l'ouverture
const SLIDE = 150
// Distance (en px) dont la feuille redescend avant de disparaître
const NUDGE = 20
// Événements qui montrent que l'utilisateur prend la main : la feuille arrête de suivre son contenu
const USER_EVENTS = ['touchstart', 'wheel', 'pointerdown', 'keydown']

export default {
  name: 'DownToCloseDialog',
  components: { AnimateOblykLogo },
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    width: {
      type: Number,
      default: 600
    },
    loading: {
      type: Boolean,
      default: false
    },
    paddingX: {
      type: String,
      default: 'px-4'
    },
    closeCallback: {
      type: Function,
      default: null
    },
    environment: {
      type: String,
      default: 'outdoor'
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      dialog: false,
      overlay: false,
      readyToClose: false
    }
  },

  watch: {
    modelValue (val) {
      if (val) {
        this.open()
      } else {
        this.hide(false)
      }
    }
  },

  created () {
    this.runId = 0
    this.resizeObserver = null
    this.observedScroller = null
  },

  mounted () {
    // Ouverte dès le montage (v-model déjà à true)
    if (this.modelValue) { this.open() }
  },

  beforeUnmount () {
    this.runId++
    this.stopFollowing()
  },

  methods: {
    getScroller () {
      // Vuetify 3+ : le contenu est téléporté, $el n'est qu'un nœud de commentaire ; contentEl expose l'élément `.v-overlay__content`
      const overlay = this.$refs['down-to-close-overlay']
      return overlay?.contentEl ?? null
    },

    getSheet () {
      return this.$refs['down-to-close-sheet']?.$el ?? null
    },

    waitScrollEnd (scroller, max = 600) {
      return new Promise((resolve) => {
        let idle = null
        let cap = null
        const done = () => {
          clearTimeout(idle)
          clearTimeout(cap)
          scroller.removeEventListener('scroll', onScroll)
          resolve()
        }
        const onScroll = () => {
          clearTimeout(idle)
          idle = setTimeout(done, 80)
        }
        scroller.addEventListener('scroll', onScroll, { passive: true })
        cap = setTimeout(done, max)
        idle = setTimeout(done, 120)
      })
    },

    smoothScrollTo (scroller, top, max) {
      scroller.scrollTo({ top, behavior: 'smooth' })
      return this.waitScrollEnd(scroller, max)
    },

    // Position de défilement où la feuille est entièrement visible, sans dépasser TOP_GAP du haut de l'écran
    targetScrollTop (scroller) {
      const max = scroller.scrollHeight - scroller.clientHeight
      return Math.max(0, Math.min(scroller.clientHeight - TOP_GAP, max))
    },

    async open () {
      const id = ++this.runId
      this.readyToClose = false
      this.overlay = true
      this.dialog = true

      await this.$nextTick()
      if (id !== this.runId) { return }

      const scroller = this.getScroller()
      if (!scroller) { return }

      // Entrée : la feuille part un peu plus bas et remonte en douceur
      const target = this.targetScrollTop(scroller)
      scroller.scrollTo({ top: Math.max(0, target - SLIDE), behavior: 'auto' })
      this.startFollowing(scroller)
      await this.smoothScrollTo(scroller, target)
      if (id !== this.runId) { return }

      this.readyToClose = true
    },

    // Suit la hauteur de la feuille jusqu'à ce que l'utilisateur prenne la main
    startFollowing (scroller) {
      this.stopFollowing()
      const sheet = this.getSheet()
      if (!sheet || typeof ResizeObserver === 'undefined') { return }

      this.observedScroller = scroller
      this.resizeObserver = new ResizeObserver(() => this.follow())
      this.resizeObserver.observe(sheet)
      USER_EVENTS.forEach(event => scroller.addEventListener(event, this.stopFollowing, { passive: true }))
    },

    stopFollowing () {
      if (this.resizeObserver) {
        this.resizeObserver.disconnect()
        this.resizeObserver = null
      }
      if (this.observedScroller) {
        USER_EVENTS.forEach(event => this.observedScroller.removeEventListener(event, this.stopFollowing))
        this.observedScroller = null
      }
    },

    follow () {
      const scroller = this.observedScroller
      if (!scroller || !this.dialog) { return }

      // La feuille a grandi : on la remonte (jamais plus haut que TOP_GAP). Si elle a rétréci, le navigateur la recale seul.
      // Comme à l'ouverture : saut instantané jusqu'à SLIDE px de l'arrivée, puis glissement doux sur ces derniers px,
      // pour ne pas faire attendre un long défilement.
      const target = this.targetScrollTop(scroller)
      if (target <= scroller.scrollTop + 1) { return }

      if (target - scroller.scrollTop > SLIDE) {
        scroller.scrollTo({ top: target - SLIDE, behavior: 'auto' })
      }
      scroller.scrollTo({ top: target, behavior: 'smooth' })
    },

    close () {
      this.hide(true)
    },

    // instant: close without the slide-down animation. Used when the page changes: while the overlay is open,
    // Vuetify blocks the page scroll and restores the saved position when it closes, which would cancel
    // the scroll to top done by the router on the new page.
    async hide (emit, instant = false) {
      if (!this.dialog) { return }
      const id = ++this.runId
      this.readyToClose = false
      this.stopFollowing()

      const scroller = this.getScroller()
      if (!instant && scroller && scroller.scrollTop > 1) {
        await this.smoothScrollTo(scroller, Math.max(0, scroller.scrollTop - NUDGE), 180)
        if (id !== this.runId) { return }
      }

      this.dialog = false
      this.overlay = false
      if (emit) { this.emitClose() }
    },

    topClose (isIntersecting, entries) {
      const visible = entries && entries.length
        ? entries[entries.length - 1].isIntersecting
        : isIntersecting
      if (visible && this.readyToClose) {
        this.hide(true)
      }
    },

    emitClose () {
      if (this.closeCallback) { this.closeCallback() }
      this.$emit('update:modelValue', false)
    }
  }
}
</script>

<style lang="scss">
.down-to-close-overlay {
  .v-overlay__content {
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    overflow-y: auto;
    overscroll-behavior: none;
    .down-to-close-sheet {
      position: relative;
      box-shadow: 0 7px 60px 20px rgba(0, 0, 0, 0.2), 0 13px 19px 2px rgba(0, 0, 0, 0.14), 0 5px 24px 4px rgba(0, 0, 0, 0.12);
      margin-top: 100vh;
      margin-top: 100dvh;
      width: 100vw;
    }
  }
  /* Contenu masqué pendant le chargement : hors du flux (la feuille garde la hauteur du logo) mais avec sa vraie largeur */
  .down-to-close-content--loading {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    padding-left: inherit;
    padding-right: inherit;
    visibility: hidden;
    pointer-events: none;
  }
  .down-to-close-intersect {
    height: 1px;
    width: 100%;
  }
  .close-indicator {
    div {
      display: inline-block;
      height: 5px;
      width: 50px;
      border-radius: 5px;
      background-color: rgb(200, 200, 200);
    }
  }
}
.v-theme--dark {
  .down-to-close-overlay {
    .close-indicator {
      div {
        background-color: rgb(100, 100, 100)
      }
    }
  }
}
</style>
