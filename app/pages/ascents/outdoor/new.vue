<template>
  <div>
    <page-header
      :title="$t('components.ascentCragRoute.addedAscentToLogbook')"
      back-to="/outdoor"
    />
    <v-container>
      <v-skeleton-loader
        v-if="loadingCragFromQuery"
        type="text"
      />

      <!-- Search crag -->
      <v-card
        v-if="!crag && !loadingCragFromQuery"
        elevation="0"
      >
        <v-card-title>
          <v-icon start>
            {{ mdiTerrain }}
          </v-icon>
          {{ $t('components.ascentCragRoute.whichCrag') }}
        </v-card-title>
        <v-card-text>
          <crag-search-form
            :callback="cragFromSearch"
            :used-callback="searchUsed"
            :linkable-result="false"
            :around-me-btn="true"
          />
          <div v-if="addCragBtn">
            <p class="text-right mt-3 mb-4">
              <strong class="text-disabled">
                {{ $t('components.ascentCragRoute.cragNotFound') }}
              </strong><br>
              <v-btn
                :to="`/crags/new?redirect_to=${$route.fullPath}&name=${query}`"
                variant="text"
                size="small"
              >
                <v-icon start>
                  {{ mdiPlus }}
                </v-icon>
                {{ $t('actions.addCrag') }}
              </v-btn>
            </p>
          </div>
        </v-card-text>
      </v-card>

      <!-- My crag -->
      <my-followed-crags
        v-if="!crag"
        :callback="selectFollowedCrag"
        class="mt-7"
      />

      <!-- Crag selected -->
      <div v-if="crag">
        <!-- Selected alert -->
        <v-alert
          variant="tonal"
          prominent
          type="success"
          class="mb-3"
        >
          <v-row class="align-center">
            <v-col class="grow">
              <u>{{ $t('components.crag.type') }} :</u><br>
              <v-btn
                variant="outlined"
                color="primary"
                size="small"
                :to="crag.app_path"
              >
                {{ crag.name }}
              </v-btn>
              {{ crag.city }}, {{ crag.region }} ({{ crag.country }})
            </v-col>
            <v-col class="shrink">
              <v-btn
                icon
                variant="text"
                size="large"
                color="black"
                :title="$t('actions.changeCrag')"
                @click="resetCrag"
              >
                <v-icon>
                  {{ mdiClose }}
                </v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </v-alert>

        <!-- Select crag routes -->
        <div
          v-if="!cragRoute"
          ref="cragRouteList"
        >
          <crag-routes
            :crag="crag"
            :card-elevation="0"
            :crag-route-callback="selectCragRoute"
            :sector-selector-is-filter="true"
            :show-route-sort="false"
            title-translate-key="components.ascentCragRoute.whichRoute"
          >
            <template #add-btn>
              <v-btn
                :to="cragRouteRedirectUrl"
                variant="outlined"
                size="small"
              >
                <v-icon start>
                  {{ mdiSourceBranchPlus }}
                </v-icon>
                {{ $t('actions.addRoute') }}
              </v-btn>
            </template>
          </crag-routes>
        </div>

        <div v-if="cragRoute">
          <v-alert
            variant="tonal"
            prominent
            type="success"
            class="mb-2"
          >
            <v-row class="align-center">
              <v-col class="grow">
                <u>{{ $t('models.ascentCragRoute.crag_route_id') }} :</u><br>
                <v-btn
                  variant="outlined"
                  color="primary"
                  size="small"
                  @click="openRouteInDrawer(cragRoute)"
                >
                  {{ cragRoute.grade_to_s }},
                  {{ cragRoute.name }}
                </v-btn>
                {{ $t(`models.climbs.${cragRoute.climbing_type}`) }}
              </v-col>
              <v-col class="shrink">
                <v-btn
                  icon
                  variant="text"
                  size="large"
                  color="black"
                  :title="$t('actions.changeRoute')"
                  @click="resetCragRoute"
                >
                  <v-icon>
                    {{ mdiClose }}
                  </v-icon>
                </v-btn>
              </v-col>
            </v-row>
          </v-alert>

          <!-- Ascent form -->
          <v-sheet
            v-if="!successAdded"
            ref="ascentCragRouteForm"
            class="rounded pa-4 mt-3"
          >
            <p class="mb-4">
              <v-icon start>
                {{ mdiCheckAll }}
              </v-icon>
              {{ $t('components.ascentCragRoute.new', { name: cragRoute.name } ) }}
            </p>
            <ascent-crag-route-form
              v-if="cragRoute && !loadingAscents"
              submit-methode="post"
              :crag-route="cragRoute"
              :callback="ascentAdded"
              :repetition="ascents.length > 0"
            />
          </v-sheet>

          <div v-if="successAdded">
            <v-alert
              variant="tonal"
              prominent
              type="success"
              class="mb-4"
            >
              <strong>
                {{ $t('components.ascentCragRoute.successAdd', { name: cragRoute.name } ) }}
              </strong>
            </v-alert>
            <v-row class="justify-center">
              <v-col cols="12" md="6" lg="5">
                <v-btn
                  variant="outlined"
                  block
                  color="primary"
                  class="mb-2"
                  @click="resetCragRoute"
                >
                  <v-icon start>
                    {{ mdiPlus }}
                  </v-icon>
                  {{ $t('components.ascentCragRoute.addNewAscent') }}
                </v-btn>
                <v-btn
                  variant="outlined"
                  block
                  color="primary"
                  to="/home/ascents/outdoor"
                  class="mb-2"
                >
                  <v-icon start>
                    {{ mdiBookOutline }}
                  </v-icon>
                  {{ $t('components.ascentCragRoute.seeLogbook') }}
                </v-btn>
                <v-btn
                  variant="outlined"
                  block
                  color="primary"
                  :to="crag.app_path"
                >
                  <v-icon start>
                    {{ mdiTerrain }}
                  </v-icon>
                  {{ $t('components.ascentCragRoute.goToCrag') }} : {{ crag.name }}
                </v-btn>
              </v-col>
            </v-row>
          </div>
        </div>
      </div>

      <client-only>
        <crag-route-drawer />
      </client-only>
    </v-container>
  </div>
</template>

<script>
import {
  mdiTerrain,
  mdiPlus,
  mdiSourceBranchPlus,
  mdiMagnify,
  mdiCheckAll,
  mdiClose,
  mdiBookOutline,
  mdiArrowLeft
} from '@mdi/js'
import CragSearchForm from '~/components/crags/forms/CragSearchForm'
import AscentCragRouteForm from '~/components/ascentCragRoutes/forms/AscentCragRouteForm'
import CragRoutes from '~/components/cragRoutes/CragRoutes'
import MyFollowedCrags from '~/components/users/MyFollowedCrags'
import CragRouteDrawer from '~/components/cragRoutes/CragRouteDrawer'
import PageHeader from '~/components/layouts/PageHeader'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true })

export default {
  components: {
    PageHeader,
    CragRouteDrawer,
    MyFollowedCrags,
    CragRoutes,
    AscentCragRouteForm,
    CragSearchForm
  },

  setup () {
    return {
      mdiTerrain,
      mdiPlus,
      mdiMagnify,
      mdiSourceBranchPlus,
      mdiCheckAll,
      mdiClose,
      mdiBookOutline,
      mdiArrowLeft
    }
  },

  data () {
    return {
      cragId: null,
      crag: null,
      loadingCragFromQuery: false,
      addCragBtn: false,
      addCragRouteBtn: false,
      successCrag: false,
      query: null,
      cragRouteName: null,
      cragRoutes: [],
      cragRoute: null,
      grade: null,
      loadingGrade: false,
      successAdded: false,
      ascents: [],
      loadingAscents: false
    }
  },

  computed: {
    cragRouteRedirectUrl () {
      const routeParams = []
      if (this.cragRouteName) {
        routeParams.push(`name=${this.cragRouteName}`)
      }
      if (this.grade) {
        routeParams.push(`grade=${this.grade}`)
      }
      return `${this.crag.app_path}/routes/new?redirect_to=${this.$route.path}&added_from_ascent=true&${routeParams.join('&')}`
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.cragId = urlParams.get('crag_id')
    const cragRouteId = urlParams.get('crag_route_id')
    if (this.cragId) {
      this.getCrag()
    }
    if (cragRouteId) {
      this.getCragRoute(cragRouteId)
      this.getAscents(cragRouteId)
    }
    this.$bus.on('searchCragRoutesResults', this.haveCragRoutesResults)
  },

  beforeUnmount () {
    this.$bus.off('searchCragRoutesResults', this.haveCragRoutesResults)
  },

  methods: {
    cragFromSearch (crag) {
      this.crag = crag
    },

    searchUsed (query) {
      this.addCragBtn = true
      this.query = query
    },

    selectFollowedCrag (crag) {
      this.crag = crag
    },

    resetCrag () {
      this.crag = null
      this.resetCragRoute()
    },

    resetCragRoute () {
      this.cragRoutes = []
      this.cragRoute = null
      this.successAdded = false
    },

    getCrag () {
      this.loadingCragFromQuery = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.cragId}`)
        .then((resp) => {
          this.crag = resp.data
          setTimeout(() => {
            // Ref posé sur une <div> (élément du DOM, pas de $el) et absent si la voie est déjà chargée
            this.$refs.cragRouteList?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 500)
        })
        .finally(() => {
          this.loadingCragFromQuery = false
        })
    },

    getCragRoute (cragRouteId) {
      this.loadingCragRoute = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.cragId}/crag_routes/${cragRouteId}`)
        .then((resp) => {
          this.cragRoute = resp.data
          setTimeout(() => {
            this.$refs.ascentCragRouteForm.$el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, 500)
        })
        .finally(() => {
          this.loadingCragRoute = false
        })
    },

    getAscents (cragRouteId) {
      this.loadingAscents = true
      this.ascents = []
      new OblykApi(this.$axios, this.$auth)
        .get('/ascent_crag_routes', { crag_route_id: cragRouteId })
        .then((resp) => {
          this.ascents = resp.data
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'ascentCragRouteApi')
        })
        .finally(() => {
          this.loadingAscents = false
        })
    },

    haveCragRoutesResults (results) {
      this.cragRoutes = results
      this.addCragRouteBtn = true
    },

    selectCragRoute (cragRoute) {
      this.getCragRoute(cragRoute.id)
      this.getAscents(cragRoute.id)
      this.addCragRouteBtn = false
    },

    ascentAdded () {
      this.successAdded = true
    },

    openRouteInDrawer (cragRoute) {
      this.$bus.emit('getCragRouteInDrawer', cragRoute.crag.id, cragRoute.id)
    }
  }
}
</script>
