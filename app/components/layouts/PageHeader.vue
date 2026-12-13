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
          exact
          icon
          variant="text"
          size="large"
          :to="URLBackTo ? URLBackTo : backTo"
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
export default {
  name: 'PageHeader',
  props: {
    title: {
      type: String,
      required: true
    },
    backTo: {
      type: String,
      required: true
    },
    links: {
      type: Array,
      default: null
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

  data () {
    return {
      URLBackTo: null
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    hasTitleSlot () {
      return !!this.$slots.title
    },

    // Onglet actif calculé sur le chemin : avec vue-router 4, un lien non exact n'est actif
    // que pour ses routes enfants, et non pour tout chemin qui commence par le sien
    // (ex. : `spaces/[gymSpaceId]/…` n'est pas une route enfant de `spaces/index.vue`).
    // Vuetify ne colore un onglet-lien que si le lien du routeur est actif : la couleur
    // de l'onglet actif passe donc par `base-color`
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

    // Couleur du thème du même nom que l'environnement, `primary` hors environnement
    environmentColor () {
      return ['indoor', 'outdoor', 'community'].includes(this.oblykEnvironment) ? this.oblykEnvironment : 'primary'
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.URLBackTo = urlParams.get('back_to')
    if (this.URLBackTo) {
      const url = new URL(window.location.href)
      url.searchParams.delete('back_to')
      window.history.replaceState({}, '', url.toString())
    }
  },

  methods: {
    // L'écouteur rend `model-value` contrôlé (Vuetify l'exige) : la sélection faite par les liens
    // des onglets est ignorée, seul `activeLinkIndex` (calculé sur la route) compte
    ignoreTabsSelection () {},

    normalizePath (path) {
      return path.length > 1 ? path.replace(/\/+$/, '') : path
    }
  }
}
</script>
