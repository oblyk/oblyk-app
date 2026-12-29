<template>
  <v-sheet
    class="page-header-sheet border-bottom"
    :class="`page-header-sheet-${oblykEnvironment}`"
  >
    <div
      class="page-header-container"
      :class="fluidContainer ? '--fluid-container' : null"
    >
      <div class="page-header-sheet-back-btn">
        <v-btn
          icon
          variant="text"
          size="large"
          :href="parentPage"
          @click.exact.prevent="$backStack.goBack(parentPage)"
        >
          <v-icon color="primary">
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>
      </div>
      <div class="page-header-sheet-content flex-grow-1">
        <div
          class="page-header-sheet-title"
          :class="links ? '--with-links' : null"
        >
          <slot
            v-if="hasTitleSlot"
            name="title"
          />
          <h1
            v-else
            class="text-headline-small font-weight-black text-no-wrap"
          >
            {{ title }}
          </h1>
        </div>
        <v-tabs
          v-if="links"
          :key="`refresh-key-${refreshKey}`"
          class="page-header-sheet-tabs"
          :model-value="activeLinkIndex"
          :mandatory="false"
          height="28"
          hide-slider
          :color="environmentColor"
          @update:model-value="ignoreTabsSelection"
        >
          <v-tab
            v-for="(link, linkIndex) in links"
            :key="`link-index-${linkIndex}`"
            :value="linkIndex"
            :class="link.badge ? '--with-badge' : null"
            :base-color="linkIndex === activeLinkIndex ? environmentColor : undefined"
            :to="link.to"
            :replace="!tabsInBackStack"
            :exact="link.exactPath === null || link.exactPath === undefined ? true : link.exactPath"
          >
            <v-icon
              v-if="link.icon"
              :start="link.title !== null"
              size="small"
            >
              {{ link.icon }}
            </v-icon>
            {{ link.title }}
            <v-chip
              v-if="link.badge"
              size="small"
              :color="environmentColor"
              class="ml-1 px-2 font-weight-bold"
              variant="flat"
            >
              {{ link.badge }}
            </v-chip>
          </v-tab>
        </v-tabs>
      </div>
    </div>
  </v-sheet>
</template>

<script>
import { mdiArrowLeft } from '@mdi/js'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
import { internalPath } from '~/services/session/session'
export default {
  name: 'PageHeader',
  props: {
    title: {
      type: String,
      required: true
    },
    // Page opened by the arrow when no page was visited before (shared link). By default, the page of the
    // `redirect_to` parameter (forms), or else the page above in the site tree
    backTo: {
      type: String,
      default: null
    },
    links: {
      type: Array,
      default: null
    },
    // Each tab counts as a step of the back arrow and of the browser, instead of replacing the previous one
    tabsInBackStack: {
      type: Boolean,
      default: false
    },
    fluidContainer: {
      type: Boolean,
      default: false
    },
    refreshKey: {
      type: Number,
      default: 0
    }
  },

  setup () {
    return {
      mdiArrowLeft
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    parentPage () {
      return this.backTo || internalPath(this.$route.query.redirect_to) || this.$backStack.parentPath(this.$route.path)
    },

    hasTitleSlot () {
      return !!this.$slots.title
    },

    // Active tab computed from the path: with vue-router, a non-exact link is only active
    // for its child routes, not for every path that starts with its own
    // (e.g. `spaces/[gymSpaceId]/…` is not a child route of `spaces/index.vue`).
    // Vuetify only colors a link tab when the router link is active: the active tab
    // color therefore goes through `base-color`
    activeLinkIndex () {
      if (!this.links) { return null }
      const currentPath = this.normalizePath(this.$route.path)
      let activeIndex = null
      let activeLength = -1
      this.links.forEach((link, linkIndex) => {
        const linkPath = this.normalizePath(this.$router.resolve(link.to).path)
        const exact = link.exactPath === null || link.exactPath === undefined ? true : link.exactPath
        const match = currentPath === linkPath || (!exact && currentPath.startsWith(`${linkPath}/`))
        if (match && linkPath.length > activeLength) {
          activeIndex = linkIndex
          activeLength = linkPath.length
        }
      })
      return activeIndex
    },

    oblykEnvironment () {
      return this.oblykEnvironmentStore.getOblykEnvironment || 'no-environment'
    },

    // Theme color named after the environment, `primary` outside any environment
    environmentColor () {
      return ['indoor', 'outdoor', 'community'].includes(this.oblykEnvironment) ? this.oblykEnvironment : 'primary'
    }
  },

  methods: {
    // The listener makes `model-value` controlled (required by Vuetify): the selection made by the tab
    // links is ignored, only `activeLinkIndex` (computed from the route) counts
    ignoreTabsSelection () {},

    normalizePath (path) {
      return path.length > 1 ? path.replace(/\/+$/, '') : path
    }
  }
}
</script>
