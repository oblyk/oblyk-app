<template>
  <div>
    <p class="font-weight-bold mb-4">
      {{ $t('components.logBook.inFewFigures') }}
    </p>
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
        {{ $t('common.figures.crags', { count: figures.crags }, figures.crags) }}
      </v-col>
      <v-col cols="6" md="4">
        <v-icon start>
          {{ mdiPineTree }}
        </v-icon>
        {{ $t('common.figures.regions', { count: figures.regions }, figures.regions) }}
      </v-col>
      <v-col cols="6" md="4">
        <v-icon start>
          {{ mdiCheckAll }}
        </v-icon>
        {{ $t('common.figures.ascents', { count: figures.ascents }, figures.ascents) }}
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
        class="text-center mt-4"
      >
        <v-btn
          variant="outlined"
          class="mr-2"
          to="/home/climbing-sessions?only-outdoor=true"
        >
          <v-icon
            start
            color="primary"
          >
            {{ mdiTimelineText }}
          </v-icon>
          {{ $t('components.climbingSession.myOutdoorSession') }}
        </v-btn>
        <v-btn
          variant="outlined"
          to="/ascents/outdoor/new"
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
  </div>
</template>

<script>
import {
  mdiEarth,
  mdiTerrain,
  mdiPineTree,
  mdiCheckAll,
  mdiArrowExpandAll,
  mdiArrowCollapseUp,
  mdiTimelineText,
  mdiPlusBoxOutline
} from '@mdi/js'
import { GradeMixin } from '@/mixins/GradeMixin'

export default {
  name: 'LogBookFigures',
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
      mdiCheckAll,
      mdiArrowExpandAll,
      mdiArrowCollapseUp,
      mdiTimelineText,
      mdiPlusBoxOutline
    }
  }
}
</script>
