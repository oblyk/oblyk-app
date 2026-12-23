<template>
  <div>
    <page-header
      :title="$t('components.ascentCragRoute.addedAscentToLogbook')"
      back-to="/indoor"
    />
    <v-container>
      <!-- Display loader if gym_id is in url -->
      <v-skeleton-loader
        v-if="loadingGymFromQuery"
        type="list-item-avatar"
      />

      <!-- Gym search form -->
      <v-card v-if="!selectedGym && !ascentAdded && !loadingGymFromQuery">
        <v-card-title>
          <v-icon start>
            {{ mdiOfficeBuildingMarker }}
          </v-icon>
          {{ $t('components.ascentGymRoute.whichGym') }}
        </v-card-title>
        <v-card-text>
          <gym-search-form
            :callback="gymFormSearch"
            :used-callback="searchUsed"
            :linkable-result="false"
            :around-me-btn="true"
          />
          <div v-if="addGymBtn">
            <p class="text-right mt-3 mb-4">
              <strong class="text-disabled">
                {{ $t('components.ascentGymRoute.gymNotFound') }}
              </strong><br>
              <v-btn
                :to="`/gyms/new?redirect_to=${$route.fullPath}&name=${query}`"
                variant="text"
                size="small"
              >
                <v-icon start>
                  {{ mdiPlus }}
                </v-icon>
                {{ $t('actions.addGym') }}
              </v-btn>
            </p>
          </div>
        </v-card-text>
      </v-card>

      <!-- My Gyms -->
      <my-followed-gyms
        v-if="!selectedGym"
        :callback="selectFollowedGym"
        class="mt-7"
      />

      <!-- Gym card and ascents form -->
      <div v-if="selectedGym && !ascentAdded">
        <gym-small-card
          :gym="selectedGym"
          :small="true"
        />

        <v-card class="pa-4 mt-3">
          <ascent-gym-bulk-form
            :gym="selectedGym"
            :callback="addCallback"
          />
        </v-card>
      </div>

      <!-- Success message and redirect btn -->
      <div
        v-if="selectedGym && ascentAdded"
        class="mt-3"
      >
        <v-alert
          type="success"
          variant="tonal"
        >
          {{ $t('components.ascentGymRoute.addingSuccess') }}
        </v-alert>
        <v-row class="justify-center">
          <v-col cols="12" md="4" lg="3">
            <v-btn
              block
              variant="outlined"
              :to="selectedGym.app_path"
            >
              <v-icon
                color="primary"
                start
              >
                {{ mdiOfficeBuildingMarker }}
              </v-icon>
              {{ $t('components.ascentGymRoute.gymPage') }}
            </v-btn>
          </v-col>
          <v-col cols="12" md="4" lg="3">
            <v-btn
              block
              variant="outlined"
              to="/home/ascents/indoor"
            >
              <v-icon
                color="primary"
                start
              >
                {{ mdiBookCheckOutline }}
              </v-icon>
              {{ $t('components.ascentCragRoute.seeLogbook') }}
            </v-btn>
          </v-col>
          <v-col cols="12" md="4" lg="3">
            <v-btn
              block
              variant="outlined"
              @click="reset"
            >
              <v-icon
                color="primary"
                start
              >
                {{ mdiPlusBoxOutline }}
              </v-icon>
              {{ $t('components.ascentGymRoute.addNewAscents') }}
            </v-btn>
          </v-col>
        </v-row>
      </div>
    </v-container>
  </div>
</template>

<script>
import {
  mdiOfficeBuildingMarker,
  mdiPlusBoxOutline,
  mdiBookCheckOutline,
  mdiPlus
} from '@mdi/js'
import GymSearchForm from '~/components/gyms/forms/GymSearchForm'
import GymSmallCard from '~/components/gyms/GymSmallCard'
import AscentGymBulkForm from '~/components/ascentGymRoutes/forms/AscentGymBulkForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import MyFollowedGyms from '~/components/users/MyFollowedGyms'
import PageHeader from '~/components/layouts/PageHeader'

export default {
  components: { PageHeader, MyFollowedGyms, AscentGymBulkForm, GymSmallCard, GymSearchForm },

  setup () {
    return {
      mdiOfficeBuildingMarker,
      mdiPlusBoxOutline,
      mdiBookCheckOutline,
      mdiPlus
    }
  },

  data () {
    return {
      gymId: null,
      loadingGymFromQuery: false,
      addGymBtn: false,
      selectedGym: null,
      ascentAdded: false,
      query: null
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.gymId = urlParams.get('gym_id')
    if (this.gymId) {
      this.getGym()
    }
  },

  methods: {
    getGym () {
      this.loadingGymFromQuery = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gymId}`)
        .then((resp) => {
          this.selectedGym = resp.data
        })
        .finally(() => {
          this.loadingGymFromQuery = false
        })
    },

    selectFollowedGym (gym) {
      if (gym.gym_spaces_count > 0) {
        this.$router.push(`${gym.app_path}/spaces`)
      } else {
        this.selectedGym = gym
      }
    },

    searchUsed (query) {
      this.addGymBtn = true
      this.query = query
    },

    gymFormSearch (gym) {
      if (gym.public_guide_book) {
        this.$router.push(gym.app_paths.public_space)
      } else {
        this.selectedGym = gym
      }
    },

    addCallback () {
      this.ascentAdded = true
    },

    reset () {
      this.ascentAdded = false
      this.selectedGym = null
    }
  }
}
</script>
