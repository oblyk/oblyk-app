<template>
  <div>
    <page-header :title="$t('components.gymRankingSystems.title')" />
    <v-container>
      <spinner v-if="!gym" />
      <div v-else>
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
  </div>
</template>

<script>
import { mdiArrowRight, mdiArrowLeft } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import RankingSystemForm from '~/components/gyms/forms/RankingSystemForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, RankingSystemForm, Spinner },
  mixins: [GymFetchConcern],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiArrowRight,
      mdiArrowLeft
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.rankingSystems.title')
    }
  }
}
</script>
