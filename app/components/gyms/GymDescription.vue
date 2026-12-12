<template>
  <v-card class="full-height">
    <v-card-title>
      <v-icon start color="primary">
        {{ mdiText }}
      </v-icon>
      {{ $t('models.gym.description') }}
    </v-card-title>
    <v-card-text>
      <markdown-text
        v-if="gym.description"
        :text="gym.description"
      />
    </v-card-text>
    <div
      v-if="gym.upcoming_contests.length > 0"
      class="px-4"
    >
      <p class="font-weight-bold">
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
    </div>
    <v-card-text>
      <v-chip
        v-for="climb in gym.climbing_types"
        :key="climb"
        class="ma-1"
      >
        {{ $t(`models.climbs.${climb}`) }}
      </v-chip>
    </v-card-text>
    <v-card-text
      v-if="!gym.administered"
      class="text-center"
    >
      <v-btn
        variant="outlined"
        :to="`${gym.app_path}/administration-request?back_to=${gym.app_path}`"
        color="deep-purple-accent-3"
      >
        {{ $t('components.gym.IAmManager') }}
      </v-btn>
      <div>
        <v-btn
          variant="text"
          color="deep-purple-accent-4"
          :to="`/about/indoor?back_to=${gym.app_path}`"
        >
          {{ $t('components.gym.createYourGuidebook') }}
        </v-btn>
      </div>
    </v-card-text>
    <v-card-text
      v-if="gym.public_guide_book"
      class="text-center"
    >
      <v-btn
        color="deep-purple-accent-4"
        elevation="0"
        variant="outlined"
        size="large"
        class="font-weight-black"
        :to="gym.app_paths.public_space"
      >
        <v-icon size="25" start class="mr-3">
          {{ mdiSourceBranch }}
        </v-icon>
        TOPO
      </v-btn>
    </v-card-text>
  </v-card>
</template>

<script>
import { mdiText, mdiTrophy, mdiSourceBranch } from '@mdi/js'
import ContestItemList from '~/components/contests/ContestItemList.vue'

const MarkdownText = defineAsyncComponent(() => import('@/components/ui/MarkdownText'))

export default {
  name: 'GymDescription',
  components: { ContestItemList, MarkdownText },
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiText,
      mdiTrophy,
      mdiSourceBranch
    }
  }
}
</script>
