<template>
  <div class="app-height">
    <spray-wall-route-editor
      v-if="sprayWall && gym && (!needSprayWallRouteParent || sprayWallRouteParent !== null)"
      :spray-wall="sprayWall"
      :spray-wall-route-parent="sprayWallRouteParent"
      :gym="gym"
    />
    <div
      v-else
      class="d-flex align-center justify-center full-height"
    >
      <div class="text-center">
        <animate-oblyk-logo animate color="#743ad5" />
        <div>
          {{ $t('models.sprayWallRoutes.load') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SprayWallRouteEditor from '~/components/sprayWallRoutes/SprayWallRouteEditor'
import AnimateOblykLogo from '~/components/layouts/AnimateOblykLogo.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AnimateOblykLogo, SprayWallRouteEditor },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Créer un bloc sur {name}'
      },
      en: {
        metaTitle: 'Create a problem on {name}'
      }
    }
  },

  data () {
    return {
      sprayWall: null,
      needSprayWallRouteParent: true,
      loadingSprayWall: true,
      sprayWallRouteParent: null,
      sprayWallRouteParentId: null,
      loadingSprayWallRouteParent: null
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.sprayWall?.title })
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.sprayWallRouteParentId = urlParams.get('spray_wall_route_parent_id')
    if (this.sprayWallRouteParentId) {
      this.getSprayWallRouteParent()
    } else {
      this.needSprayWallRouteParent = false
    }
    this.getSprayWall()
  },

  methods: {
    getSprayWall () {
      this.loadingSprayWall = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}`)
        .then((resp) => {
          this.sprayWall = resp.data
        })
        .finally(() => {
          this.loadingSprayWall = false
        })
    },

    getSprayWallRouteParent () {
      this.loadingSprayWallRouteParent = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}/spray_wall_routes/${this.sprayWallRouteParentId}`)
        .then((resp) => {
          this.sprayWallRouteParent = resp.data
        })
        .finally(() => {
          this.loadingSprayWallRouteParent = false
        })
    }
  }
}
</script>
