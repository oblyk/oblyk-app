<template>
  <v-container>
    <spinner v-if="!gym" />
    <div v-else>
      <v-breadcrumbs :items="breadcrumbs" />
      <h2 class="mb-0">
        {{ $t('components.levelAndGrades.title') }}
      </h2>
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
</template>

<script>
import { mdiArrowRight } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import Spinner from '~/components/layouts/Spiner'
import LevelsForm from '~/components/gyms/forms/LevelsForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { LevelsForm, Spinner },
  mixins: [GymFetchConcern],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiArrowRight
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Couleurs et cotations'
      },
      en: {
        metaTitle: 'Colors and grades'
      }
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
      title: this.$t('metaTitle')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.levelsAndGardes'),
          to: `${this.gym?.app_paths?.admin}/levels`,
          exact: true
        }
      ]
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
