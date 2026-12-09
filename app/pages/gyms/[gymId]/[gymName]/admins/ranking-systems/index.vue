<template>
  <v-container>
    <spinner v-if="!gym" />
    <div v-else>
      <v-breadcrumbs :items="breadcrumbs" />
      <h2 class="mb-0">
        {{ $t('components.gymRankingSystems.title') }}
      </h2>
      <p
        class="text-body-large mb-5"
        v-html="$t('components.gymRankingSystems.explain')"
      />
      <ranking-system-form :gym="gym" />
      <div class="border-top d-flex mt-4 pt-4">
        <v-btn
          variant="text"
          :to="`${gym.app_paths.admin}/levels`"
        >
          <v-icon start>
            {{ mdiArrowLeft }}
          </v-icon>
          {{ $t('components.gymAdmin.levelsAndGardes') }}
        </v-btn>
        <v-btn
          variant="text"
          class="ml-auto"
          :to="`${gym.app_paths.admin}/climbing-styles`"
        >
          {{ $t('components.gymAdmin.styles') }}
          <v-icon end>
            {{ mdiArrowRight }}
          </v-icon>
        </v-btn>
      </div>
    </div>
  </v-container>
</template>

<script>
import { mdiArrowRight, mdiArrowLeft } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import Spinner from '~/components/layouts/Spiner'
import RankingSystemForm from '~/components/gyms/forms/RankingSystemForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { RankingSystemForm, Spinner },
  mixins: [GymFetchConcern],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiArrowRight,
      mdiArrowLeft
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'System de classement'
      },
      en: {
        metaTitle: 'Ranking system'
      }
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
          title: this.$t('components.gymAdmin.rakingSystem'),
          to: `${this.gym?.app_paths?.admin}/ranking-systems`,
          exact: true
        }
      ]
    }
  }
}
</script>
