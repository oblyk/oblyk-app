<template>
  <div
    v-if="$auth.loggedIn || gym.sorts_available.difficulty_by_point"
    class="d-flex justify-end"
  >
    <div
      v-if="$auth.loggedIn"
      class="mr-1 w-50"
    >
      <v-btn
        block
        class="pa-4"
        :size="$vuetify.display.mobile ? 'small' : undefined"
        variant="outlined"
        to="/home/ascents/indoor"
      >
        <v-icon start>
          {{ mdiChartBoxOutline }}
        </v-icon>
        {{ $t('components.user.cardsTitle.myLogbook') }}
      </v-btn>
    </div>
    <div
      v-if="gym.display_ranking"
      class="ml-1 w-50"
    >
      <v-btn
        block
        class="pa-4"
        :size="$vuetify.display.mobile ? 'small' : undefined"
        variant="outlined"
        :to="`${gym.app_path}/ranking`"
      >
        <v-icon start>
          {{ mdiTrophy }}
        </v-icon>
        {{ $t('components.gymRanking.rank') }}
      </v-btn>
    </div>
  </div>
</template>

<script>
import { mdiTrophy, mdiChartBoxOutline } from '@mdi/js'

export default {
  name: 'GymRankingAndLogbook',
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiTrophy,
      mdiChartBoxOutline
    }
  }
}
</script>
