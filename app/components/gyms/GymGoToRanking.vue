<template>
  <v-sheet
    v-if="gym.sorts_available.difficulty_by_point"
    class="pa-2 rounded text-right"
    :class="additionalClass"
  >
    <v-btn
      variant="outlined"
      color="primary"
      :to="`${gym.app_path}/ranking`"
    >
      <v-icon start>
        {{ mdiTrophy }}
      </v-icon>
      {{ $t('components.gymRanking.rank') }}
    </v-btn>
  </v-sheet>
</template>

<script>
import { mdiTrophy } from '@mdi/js'

export default {
  name: 'GymGoToRanking',
  props: {
    gym: {
      type: Object,
      required: true
    },
    additionalClass: {
      type: String,
      default: null
    }
  },

  setup () {
    return {
      mdiTrophy
    }
  }
}
</script>
