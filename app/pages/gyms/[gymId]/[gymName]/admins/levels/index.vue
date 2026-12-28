<template>
  <div>
    <page-header :title="$t('components.levelAndGrades.title')" />
    <v-container>
      <spinner v-if="!gym" />
      <div v-else>
        <p
          class="text-body-large mb-5"
          v-html="$t('components.levelAndGrades.explain')"
        />
        <div v-if="gymLevels">
          <levels-form
            :gym="gym"
            :gym-levels="gymLevels"
          />
          <div class="border-top d-flex mt-4 pt-4">
            <v-btn
              variant="text"
              class="ml-auto"
              :to="`${gym.app_paths.admin}/ranking-systems`"
            >
              {{ $t('components.gymAdmin.rakingSystem') }}
              <v-icon end>
                {{ mdiArrowRight }}
              </v-icon>
            </v-btn>
          </div>
        </div>
        <spinner v-else />
      </div>
    </v-container>
  </div>
</template>

<script>
import { mdiArrowRight } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import LevelsForm from '~/components/gyms/forms/LevelsForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, LevelsForm, Spinner },
  mixins: [GymFetchConcern],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiArrowRight
    }
  },

  data () {
    return {
      loadingGymLevels: true,
      gymLevels: null
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.levels.title')
    }
  },

  mounted () {
    this.getLevel()
  },

  methods: {
    getLevel () {
      this.loadingGymLevels = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_levels`)
        .then((resp) => {
          this.gymLevels = {
            sport_climbing: null,
            bouldering: null,
            pan: null
          }
          for (const gymLevel of resp.data) {
            this.gymLevels[gymLevel.climbing_type] = gymLevel
          }
        })
        .finally(() => {
          this.loadingGymLevels = false
        })
    }
  }
}
</script>
