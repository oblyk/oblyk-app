<template>
  <v-navigation-drawer
    v-model="localityDrawer"
    class="locality-user-drawer"
    temporary
    absolute
    location="right"
    :touchless="!localityDrawer"
  >
    <v-skeleton-loader
      v-if="loadingLocality"
      type="article"
    />

    <!-- Locality information -->
    <div v-else>
      <v-list>
        <v-list-item lines="three">
            <v-list-item-title class="text-headline-large">
              {{ locality.name }}
            </v-list-item-title>
            <v-list-item-subtitle>
              {{ locality.region }}, {{ locality.country }}
            </v-list-item-subtitle>
            <v-list-item-subtitle class="font-weight-bold">
              {{ $t('common.climbers.long', { count: locality.partner_search_users_count }, locality.partner_search_users_count) }}
            </v-list-item-subtitle>
          <template #append>
            <v-list-item-action>
              <v-btn
                size="large"
                icon
                variant="text"
                @click="closeDrawer()"
              >
                <v-icon size="large">
                  {{ mdiClose }}
                </v-icon>
              </v-btn>
            </v-list-item-action>
          </template>
        </v-list-item>
      </v-list>
    </div>

    <!-- Climbers list -->
    <div
      v-if="!loadingLocality && $auth.loggedIn"
      class="px-4"
    >
      <locality-user-filter
        v-model="filters"
        class="mt-2"
        bg-color="back-app-color"
        :elevation="0"
      />

      <div
        v-for="(climberLocality, climberIndex) in climbers"
        :key="`climber-index-${climberIndex}`"
      >
        <locality-user-card
          :climber-locality="climberLocality"
        />
      </div>
      <loading-more
        :get-function="getClimbers"
        :loading-more="loadingMoreData"
        :no-more-data="noMoreDataToLoad"
        skeleton-type="list-item-three-line"
      />
    </div>

    <!-- If no climbers -->
    <p
      v-if="climbers.length === 0 && !loadingClimbers"
      class="text-disabled text-center my-5"
    >
      {{ $t('common.pages.partner.emptyClimbersWithFilter') }}
    </p>

    <!-- If no connected -->
    <v-sheet
      v-if="!loadingLocality && !$auth.loggedIn"
      class="pa-4 border rounded mt-5 mx-4 text-center"
    >
      <p class="mb-4" v-html="$t('common.pages.partner.connectForMatch', { name: locality.name })" />
      <div>
        <v-btn
          elevation="0"
          color="primary"
          :to="`/sign-up?back_to=${$route.fullPath}`"
        >
          {{ $t('actions.createFreeAccount') }}
        </v-btn>
      </div>
      <div class="mt-3">
        <v-btn
          variant="text"
          size="small"
          color="primary"
          to="/about/partner-search"
        >
          {{ $t('common.pages.partner.howIsWork') }}
        </v-btn>
      </div>
    </v-sheet>
  </v-navigation-drawer>
</template>

<script>
import { mdiClose, mdiMagnify, mdiFilterOff } from '@mdi/js'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import LoadingMore from '~/components/layouts/LoadingMore.vue'
import LocalityUserCard from '~/components/localityUsers/LocalityUserCard.vue'
import LocalityUserFilter from '~/components/localityUsers/LocalityUserFilter.vue'

export default {
  name: 'LocalityUserDrawer',
  components: {
    LocalityUserFilter,
    LocalityUserCard,
    LoadingMore
  },
  mixins: [LoadingMoreHelpers],

  setup () {
    return {
      mdiClose,
      mdiMagnify,
      mdiFilterOff
    }
  },

  data () {
    return {
      localityDrawer: false,
      locality: null,
      loadingLocality: true,
      loadingClimbers: true,
      climbers: [],
      filters: {
        partnerSearch: false,
        climbingType: null,
        level: null
      }
    }
  },

  computed: {
    localityId () {
      return this.$route.query.locality
    }
  },

  watch: {
    localityId () {
      if (this.localityId) {
        this.getLocality()
      }
    },

    localityDrawer () {
      if (this.localityDrawer === false && this.localityId) {
        this.closeDrawer()
      }
    },

    filters: {
      handler () {
        this.getClimbers(true)
      },
      deep: true
    }
  },

  mounted () {
    if (this.localityId) {
      this.getLocality()
    }
  },

  methods: {
    getLocality () {
      this.localityDrawer = true
      this.loadingLocality = true
      this.loadingClimbers = true
      this.climbers = []
      this.resetLoadMorePageNumber()
      new OblykApi(this.$axios, this.$auth)
        .get(`/localities/${this.localityId}`)
        .then((resp) => {
          this.locality = resp.data
          if (this.$auth.loggedIn) {
            this.getClimbers(true)
          }
        })
        .finally(() => {
          this.loadingLocality = false
        })
    },

    getClimbers (reload = false) {
      this.moreIsBeingLoaded()
      if (reload) {
        this.resetLoadMorePageNumber()
        this.loadingClimbers = true
        this.climbers = []
      }
      new OblykApi(this.$axios, this.$auth)
        .get(`/localities/${this.localityId}/climbers`, { level: this.filters.level, climbing_type: this.filters.climbingType, partner_search: true, page: this.page })
        .then((resp) => {
          for (const climberLocality of resp.data) {
            const localityUser = climberLocality
            this.climbers.push(localityUser)
          }
          this.successLoadingMore(resp)
        })
        .catch(() => {
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingClimbers = false
          this.finallyMoreIsLoaded()
        })
    },

    closeDrawer () {
      this.localityDrawer = false
      this.$router.push(this.$route.path)
    }
  }
}
</script>

<style lang="scss">
.locality-user-drawer {
  width: 700px !important;
  max-width: calc(100vw - 50px);
  position: fixed;
  height: 100vh !important;
  &.v-navigation-drawer {
    z-index: 300;
  }
}

.v-theme--light {
  .locality-user-drawer {}
}
</style>
