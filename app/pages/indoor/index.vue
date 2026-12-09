<template>
  <div>
    <div class="indoor-search-head sheet-background-color border-bottom d-block d-md-none">
      <div class="indoor-search-head-container">
        <client-only>
          <indoor-global-search />
        </client-only>
      </div>
    </div>

    <v-container class="common-page-container align-center">
      <div class="d-none d-sm-flex mb-5">
        <h1 class="font-weight-black indoor-big-title">
          <v-icon size="35" color="#743ad5" start class="vertical-align-sub">
            {{ oblykIndoor }}
          </v-icon>
          <span>
            Indoor
          </span>
        </h1>
        <div class="ml-auto">
          <v-btn
            to="/outdoor"
            size="large"
            icon
            variant="text"
          >
            <v-icon color="primary">
              {{ mdiTerrain }}
            </v-icon>
          </v-btn>
          <v-btn
            to="/community"
            size="large"
            icon
            variant="text"
          >
            <v-icon color="primary">
              {{ oblykPartner }}
            </v-icon>
          </v-btn>
        </div>
      </div>

      <!-- IF USER NOT LOGIN -->
      <v-sheet
        v-if="!$auth.loggedIn"
        class="text-center border rounded pa-2 missing-background mb-6 indoor-join-us"
      >
        <h1 class="text-headline-small mb-1">
          <v-icon color="#d53a9d" start>
            {{ mdiCreation }}
          </v-icon>
          {{ $t('components.indoor.welcome') }}
        </h1>
        <p
          class="mb-2"
          v-html="$t('components.indoor.welcomeParagraphe')"
        />
        <div class="mb-1">
          <v-btn
            elevation="0"
            color="primary"
            :to="`/sign-up?redirect_to=${$route.fullPath}`"
          >
            {{ $t('actions.createMyAccount') }}
          </v-btn>
        </div>
        <v-btn
          variant="text"
          size="small"
          elevation="0"
          color="primary"
          :to="`/sign-in?redirect_to=${$route.fullPath}&alert=false`"
        >
          {{ $t('actions.signIn') }}
        </v-btn>
      </v-sheet>

      <!-- MY CLIMBING GYMS -->
      <client-only>
        <div v-if="$auth.loggedIn" class="mb-6">
          <p class="mb-1 font-weight-medium">
            <v-icon
              color="primary"
              start
              class="vertical-align-top"
            >
              {{ mdiStar }}
            </v-icon>
            {{ $t('components.user.myFollowedGym', 2) }}
          </p>
          <my-favorite-gyms-carousel />
        </div>

        <!-- CONTEST À VENIR -->
        <my-upcoming-contests
          v-if="$auth.loggedIn"
          class="mb-6"
        />

        <!-- LOG BOOK -->
        <log-book-indoor-small-figures
          v-if="$auth.loggedIn"
          class="mb-6"
        />

        <!-- NEARBY GYM -->
        <nearby-gyms-carousel class="mb-6" />
      </client-only>

      <!-- TOOL AND LINKS -->
      <div class="mb-6">
        <p class="mb-1 font-weight-medium">
          <v-icon color="primary" start class="vertical-align-top">
            {{ mdiPlusBox }}
          </v-icon>
          {{ $t('components.indoor.moreIndoor') }}
        </p>
        <v-row class="v-row-gutters-12 mb-2">
          <v-col cols="6" md="4" lg="3">
            <v-card to="/maps/gyms">
              <v-img
                src="/images/gym-map.jpg"
                alt="Carte des salles"
                class="align-end text-white"
                gradient="to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,.6)"
                cover
              >
                <v-theme-provider theme="dark">
                  <p class="ma-2 font-weight-bold text-truncate">
                    {{ $t('components.search.map.gym') }}
                  </p>
                </v-theme-provider>
              </v-img>
            </v-card>
          </v-col>
          <v-col cols="6" md="4" lg="3">
            <v-card to="/contests">
              <v-img
                src="/images/contests.jpg"
                alt="Image représentant un contest"
                class="align-end text-white"
                gradient="to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,.6)"
                cover
              >
                <v-theme-provider theme="dark">
                  <p class="ma-2 font-weight-bold text-truncate">
                    {{ $t('components.contest.title') }}
                  </p>
                </v-theme-provider>
              </v-img>
            </v-card>
          </v-col>
        </v-row>
      </div>

      <!-- OTHER LINK AND TOOL -->
      <client-only>
        <v-sheet
          v-if="$auth.loggedIn"
          class="rounded-sm mb-2"
          border
        >
          <v-list-item
            link
            to="/gyms/new"
          >
            <template #prepend>
              <div class="mr-3">
                <v-icon size="large" color="primary">
                  {{ mdiPlusBoxOutline }}
                </v-icon>
              </div>
            </template>
              <v-list-item-title>
                {{ $t('actions.addGym') }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-wrap">
                Il manque une salle à notre base ? Ajoutez-la !
              </v-list-item-subtitle>
          </v-list-item>
        </v-sheet>
      </client-only>
      <v-sheet class="rounded-sm mb-2" border>
        <v-list-item
          link
          to="/about/indoor"
        >
          <template #prepend>
            <div class="mr-3">
              <v-icon size="large" color="primary">
                {{ mdiSourceBranch }}
              </v-icon>
            </div>
          </template>
            <v-list-item-title>
              <v-icon color="#743ad5" class="vertical-align-bottom mr-1">
                {{ mdiProfessionalHexagon }}
              </v-icon>
              Vous êtes gérant d'une salle ?
            </v-list-item-title>
            <v-list-item-subtitle class="text-wrap">
              Vous êtes gérant, ouvreur, ou bénévole d'un club ?
            </v-list-item-subtitle>
        </v-list-item>
      </v-sheet>
    </v-container>
  </div>
</template>

<script>
import {
  mdiStar,
  mdiPlusBoxOutline,
  mdiPlusBox,
  mdiSourceBranch,
  mdiCreation,
  mdiProfessionalHexagon,
  mdiTerrain
} from '@mdi/js'
import { oblykIndoor, oblykPartner } from '~/assets/oblyk-icons'
import NearbyGymsCarousel from '~/components/gyms/NearbyGymsCarousel'
import LogBookIndoorSmallFigures from '~/components/logBooks/indoors/LogBookIndoorSmallFigures'
import IndoorGlobalSearch from '~/components/indoor/IndoorGlobalSearch'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const MyFavoriteGymsCarousel = defineAsyncComponent(() => import('~/components/gyms/MyFavoriteGymsCarousel'))
const MyUpcomingContests = defineAsyncComponent(() => import('~/components/users/MyUpcomingContests'))

export default {
  components: {
    IndoorGlobalSearch,
    LogBookIndoorSmallFigures,
    NearbyGymsCarousel,
    MyUpcomingContests,
    MyFavoriteGymsCarousel
  },

  setup () {
    return {
      mdiStar,
      mdiPlusBoxOutline,
      mdiPlusBox,
      mdiSourceBranch,
      mdiCreation,
      mdiProfessionalHexagon,
      oblykIndoor,
      mdiTerrain,
      oblykPartner
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Indoor',
        metaDescription: "Tous l'indoor sur oblyk, vos favoris, cartes de salles, salles proches"
      },
      en: {
        metaTitle: 'Indoor',
        metaDescription: 'All indoor activities on oblyk, your favourites, venue maps, nearby venues'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle'),
      meta: [
        { hid: 'robots', name: 'robots', content: 'noindex' },
        { hid: 'description', name: 'description', content: this.$t('metaDescription') },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle') },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  mounted () {
    this.oblykEnvironmentStore.clearHubs()
  }
}
</script>

<style lang="scss">
.indoor-search-head {
  position: sticky;
  top: 0;
  z-index: 1;
  height: 64px;
  .indoor-search-head-container {
    max-width: 1100px;
    margin-right: auto;
    margin-left: auto;
    padding: 9px;
  }
}
.indoor-big-title {
  span {
    background: linear-gradient(to right, #743ad5, #d53a9d);
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
}
.indoor-join-us {
  h1 {
    background: linear-gradient(to right, #d53a9d, #743ad5);
    -webkit-text-fill-color: transparent;
    background-clip: text;
    font-size: 32px;
  }
  strong {
    color: #743ad5;
  }
}
</style>
