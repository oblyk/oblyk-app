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
        <!-- The content is mounted while loading (it may load its own data), but hidden.
             No v-show: its display is only applied after the children are mounted, which would then measure 0 px
             (e.g. spray wall panzoom). The class is set during rendering and keeps real dimensions. -->
        <div :class="{ 'down-to-close-content--loading': loading }">
          <slot />
        </div>
      </v-sheet>
    </div>
  </v-overlay>
</template>

<script>
// Sheet that slides up from the bottom of the screen and closes when swiped down.
// The content scrolls inside .v-overlay__content: the sheet starts below the screen (margin-top: 100vh)
// and is revealed by scrolling that container; scrolling back to the top closes it.
// Until the user interacts, the sheet follows the height of its content
// (loading done, async component, images…): the parent has no signal to send.
import AnimateOblykLogo from '~/components/layouts/AnimateOblykLogo.vue'

// Space (px) left at the top when the sheet is open
const TOP_GAP = 50
// Distance (px) the sheet slides when opening
const SLIDE = 150
// Distance (px) the sheet moves down before disappearing
const NUDGE = 20
// Events showing that the user takes over: the sheet stops following its content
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
    // Open on mount (v-model already true)
    if (this.modelValue) { this.open() }
  },

  beforeUnmount () {
    this.runId++
    this.stopFollowing()
  },

  methods: {
    getScroller () {
      // The content is teleported, $el is only a comment node; contentEl exposes the `.v-overlay__content` element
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

    // Scroll position where the sheet is fully visible, no closer than TOP_GAP to the top of the screen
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

      // Entrance: the sheet starts a bit lower and slides up smoothly
      const target = this.targetScrollTop(scroller)
      scroller.scrollTo({ top: Math.max(0, target - SLIDE), behavior: 'auto' })
      this.startFollowing(scroller)
      await this.smoothScrollTo(scroller, target)
      if (id !== this.runId) { return }

      this.readyToClose = true
    },

    // Follows the sheet height until the user takes over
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

      // The sheet grew: move it up (never above TOP_GAP). If it shrank, the browser adjusts it by itself.
      // As when opening: instant jump to SLIDE px from the target, then a smooth slide over these last px,
      // so a long scroll does not keep the user waiting.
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
  /* Content hidden while loading: out of the flow (the sheet keeps the logo height) but with its real width */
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
