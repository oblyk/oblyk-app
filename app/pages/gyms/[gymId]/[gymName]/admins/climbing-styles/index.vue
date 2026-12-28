<template>
  <div>
    <page-header :title="$t('components.gymClimbingStyles.title')" />
    <v-container fluid>
      <spinner v-if="!gym" />
      <div v-else>
        <div v-html="$t('components.gymClimbingStyles.explain')" />
        <v-row>
          <v-col
            v-for="climbingType in climbingTypes"
            :key="`climbing-type-${climbingType}`"
            cols="12"
            md="3"
          >
            <v-card>
              <v-card-title class="pb-2 border-bottom">
                {{ $t(`models.climbs.${climbingType}`) }}
              </v-card-title>
              <v-card-text v-if="!loadingStyles">
                <div v-if="gym.levels[climbingType].enabled">
                  <gym-climbing-styles-form
                    :gym-climbing-styles="gymClimbingStyles"
                    :climbing-type="climbingType"
                    :gym="gym"
                  />
                </div>
                <p
                  v-else
                  class="text-disabled text-center mt-5 mb-4"
                >
                  {{ $t('components.levelAndGrades.climbingTypeDisabled', { gym: gym.name, type: $t(`models.climbs.${climbingType}`) }) }}<br>
                  <nuxt-link :to="`${gym.app_paths.admin}/levels`">
                    {{ $t('components.gymAdmin.levelsAndGardes') }}
                  </nuxt-link>
                </p>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
        <div class="border-top d-flex mt-6 pt-4">
          <v-btn
            variant="text"
            :to="`${gym.app_paths.admin}/ranking-systems`"
          >
            <v-icon start>
              {{ mdiArrowLeft }}
            </v-icon>
            {{ $t('components.gymAdmin.rakingSystem') }}
          </v-btn>
          <v-btn
            variant="text"
            class="ml-auto"
            :to="`${gym.app_paths.admin}/label-templates`"
          >
            {{ $t('components.gymAdmin.labelTemplate') }}
            <v-icon end>
              {{ mdiArrowRight }}
            </v-icon>
          </v-btn>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script>
import { mdiArrowRight, mdiArrowLeft } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import GymClimbingStylesForm from '~/components/gymClimbingStyles/forms/GymClimbingStylesForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymClimbingStylesForm, Spinner },
  mixins: [GymFetchConcern],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiArrowRight,
      mdiArrowLeft
    }
  },

  data () {
    return {
      loadingStyles: true,
      gymClimbingStyles: null,
      climbingTypes: [
        'sport_climbing',
        'bouldering',
        'pan',
        'spray_wall'
      ]
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.climbingStyles.title')
    }
  },

  mounted () {
    this.getClimbingStyles()
  },

  methods: {
    getClimbingStyles () {
      this.loadingStyles = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_climbing_styles`)
        .then((resp) => {
          this.gymClimbingStyles = resp.data
        })
        .finally(() => {
          this.loadingStyles = false
        })
    }
  }
}
</script>
