<template>
  <v-sheet class="rounded">
    <p class="font-weight-bold mt-1">
      <v-icon
        start
        color="amber"
      >
        {{ mdiTrophy }}
      </v-icon>
      {{ $t('components.gym.upcomingContests', { count: gym.upcoming_contests.length }, gym.upcoming_contests.length) }}
    </p>
    <v-list lines="two">
      <contest-item-list
        v-for="(contest, contestIndex) in gym.upcoming_contests"
        :key="`contest-index-${contestIndex}`"
        :contest="contest"
        class="rounded-sm border"
      />
    </v-list>
  </v-sheet>
</template>
<script>
import { mdiTrophy } from '@mdi/js'
import ContestItemList from '~/components/contests/ContestItemList.vue'

export default {
  name: 'ContestUpComing',
  components: { ContestItemList },
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiTrophy
    }
  }
}
</script>
