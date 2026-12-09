<template>
  <v-row>
    <v-col cols="12" md="4" lg="2">
      <v-sheet class="pt-11 pa-4 rounded-sm back-app-color">
        <p class="mb-9 text-center">
          <span class="text-display-medium">
            {{ figures.ascents }}
          </span>
          <span class="text-disabled">{{ $t('common.ascents') }}</span>
        </p>
      </v-sheet>
    </v-col>
    <v-col>
      <v-row>
        <v-col cols="6" md="4">
          <v-icon start>
            {{ mdiEarth }}
          </v-icon>
          {{ $t('common.figures.countries', { count: figures.countries }, figures.countries) }}
        </v-col>
        <v-col cols="6" md="4">
          <v-icon start>
            {{ mdiTerrain }}
          </v-icon>
          {{ $t('common.figures.gyms', { count: figures.gyms }, figures.gyms) }}
        </v-col>
        <v-col cols="6" md="4">
          <v-icon start>
            {{ mdiPineTree }}
          </v-icon>
          {{ $t('common.figures.regions', { count: figures.regions }, figures.regions) }}
        </v-col>
        <v-col cols="6" md="4">
          <v-icon start>
            {{ mdiArrowExpandAll }}
          </v-icon>
          {{ $t('common.figures.meters', { count: figures.meters }, figures.meters) }}
        </v-col>
        <v-col cols="6" md="4">
          <v-icon start>
            {{ mdiArrowCollapseUp }}
          </v-icon>
          {{ $t('common.figures.max_grade', { grade: gradeValueToText(figures.max_grade_value) }) }}
        </v-col>
        <v-col
          v-if="$auth.loggedIn && user.id === $auth.user.id"
          cols="12"
          class="text-right"
        >
          <v-btn
            variant="outlined"
            class="mr-2"
            to="/home/climbing-sessions?only-indoor=true?back_to=/home/ascents/indoor"
          >
            <v-icon
              start
              color="primary"
            >
              {{ mdiTimelineText }}
            </v-icon>
            {{ $t('components.climbingSession.myIndoorSession') }}
          </v-btn>
          <v-btn
            variant="outlined"
            to="/ascents/indoor/new"
          >
            <v-icon
              start
              color="primary"
            >
              {{ mdiPlusBoxOutline }}
            </v-icon>
            {{ $t('actions.addMyAscents') }}
          </v-btn>
        </v-col>
      </v-row>
    </v-col>
  </v-row>
</template>

<script>
import {
  mdiEarth,
  mdiTerrain,
  mdiPineTree,
  mdiArrowExpandAll,
  mdiArrowCollapseUp,
  mdiPlusBoxOutline,
  mdiTimelineText
} from '@mdi/js'
import { GradeMixin } from '@/mixins/GradeMixin'

export default {
  name: 'LogBookIndoorFigures',
  mixins: [GradeMixin],
  props: {
    figures: {
      type: Object,
      required: true
    },
    user: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiEarth,
      mdiTerrain,
      mdiPineTree,
      mdiArrowExpandAll,
      mdiArrowCollapseUp,
      mdiPlusBoxOutline,
      mdiTimelineText
    }
  }
}
</script>
