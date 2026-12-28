<template>
  <div>
    <page-header
      :title="gym?.name || ''"
      :back-to="gym?.app_path"
    />
    <div class="ma-4">
      <v-skeleton-loader
        v-if="loadingRoutes"
        type="list-item-two-line, list-item-two-line, list-item-two-line"
      />
      <div v-else>
        <gym-route-list-item
          v-for="(route, routeIndex) in routes"
          :key="`route-index-${routeIndex}`"
          :gym-route="route"
          :click-callback="getRoute"
          class="border mb-2"
        />
        <div v-if="gym">
          <div class="text-center mt-5">
            <v-avatar>
              <v-img :src="imageVariant(gym.attachments.logo, { fit: 'crop', width: 100, height: 100 })" cover />
            </v-avatar>
          </div>
          <v-sheet
            class="pa-4 rounded mt-4 ml-auto mr-auto text-center"
            style="max-width: 350px"
          >
            <p class="mb-4">
              Découvrez le topo de <strong>{{ gym.name }}</strong> sur Oblyk.org !
            </p>
            <div>
              <v-btn
                elevation="0"
                color="primary"
                :to="`${gym.app_path}/spaces`"
              >
                Le topo
              </v-btn>
            </div>
          </v-sheet>
        </div>
        <v-dialog
          :key="`dialog-key-${refreshDialogKey}`"
          v-model="routeDialog"
          width="700"
        >
          <v-card class="pa-2">
            <div>
              <v-skeleton-loader
                v-if="loadingRoute"
                type="card"
              />
              <gym-route-info
                v-else
                :gym-route="gymRoute"
                :gym="gym"
                :close-callback="closeDialog"
              />
            </div>
          </v-card>
        </v-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'
import GymRouteListItem from '~/components/gymRoutes/GymRouteListItem'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymRouteInfo from '~/components/gymRoutes/GymRouteInfo.vue'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  components: { PageHeader, GymRouteInfo, GymRouteListItem },
  mixins: [GymFetchConcern, ImageVariantHelpers],

  setup () {
    return useGymFetchConcern()
  },

  data () {
    return {
      loadingRoutes: true,
      loadingRoute: true,
      routeIds: [],
      routes: [],
      refreshDialogKey: 0,
      routeDialog: false,
      gymRoute: null
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.routeIds = [...urlParams.getAll('r[]')]
    this.getRoutes()
  },

  methods: {
    getRoutes () {
      this.loadingRoutes = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_routes`, {
          order_by: 'grade',
          route_ids: this.routeIds,
          qrcode_link: false,
          direction: 'asc'
        })
        .then((resp) => {
          this.routes = []
          for (const route of resp.data) {
            this.routes.push(route)
          }
        })
        .finally(() => {
          this.loadingRoutes = false
        })
    },

    getRoute (route) {
      this.refreshDialogKey += 1
      this.loadingRoute = true
      this.routeDialog = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${route.gym.id}/gym_routes/${route.id}`)
        .then((resp) => {
          this.gymRoute = resp.data
        })
        .finally(() => {
          this.loadingRoute = false
        })
    },

    closeDialog () {
      this.routeDialog = false
    }
  }
}
</script>
