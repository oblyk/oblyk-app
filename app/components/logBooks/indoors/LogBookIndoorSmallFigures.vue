<template>
  <div>
    <p class="mb-1 font-weight-medium">
      <v-icon color="primary" start class="vertical-align-top">
        {{ mdiBookOutline }}
      </v-icon>
      {{ $t('components.dailyCrosses.myLogbook') }}
    </p>
    <v-sheet class="rounded pa-2">
      <div class="d-flex">
        <v-sheet class="pt-4 px-3 pb-1 rounded-sm back-app-color">
          <p class="mb-4 text-center">
            <span class="text-headline-large">
              {{ figures?.ascents === null ? '...' : figures?.ascents }}
            </span><br>
            <span class="text-disabled">
              {{ $t('models.gymRoute.ascents') }}
            </span>
          </p>
        </v-sheet>
        <div class="pl-2">
          <p class="font-weight-medium">
            {{ $t('components.logBook.since28Days') }}
          </p>
          <div v-if="loadingFigures">
            <p>
              ...
            </p>
            <p>
              ...
            </p>
            <div class="mb-0">
              <v-chip size="small">
                {{ $t('components.climbingSession.count', { count: '...' }, 2) }}
              </v-chip>
            </div>
          </div>
          <div v-else>
            <p>
              {{ $t('common.figures.additionalAscents', { count: figures.last_28_days.ascents }, figures.last_28_days.ascents) }}
            </p>
            <p>
              {{ $t('common.figures.gyms', { count: figures.last_28_days.gyms }, figures.last_28_days.gyms) }}
            </p>
            <div class="mb-0">
              <v-chip
                to="/home/climbing-sessions?only-indoor=true&back_to=/indoor"
                size="small"
              >
                {{ $t('components.climbingSession.count', { count: figures.last_28_days.sessions }, figures.last_28_days.sessions) }}
              </v-chip>
            </div>
          </div>
        </div>
      </div>
      <div class="text-right mt-2">
        <v-btn
          size="small"
          to="/home/ascents/indoor"
          elevation="0"
          color="primary"
        >
          <v-icon start>
            {{ mdiBookOutline }}
          </v-icon>
          {{ $t('components.user.ascentTabs.sendList') }}
        </v-btn>
        <v-btn
          to="/ascents/indoor/new"
          size="small"
          elevation="0"
          color="primary"
        >
          <v-icon start>
            {{ mdiPlusBoxOutline }}
          </v-icon>
          {{ $t('actions.addAAscents') }}
        </v-btn>
      </div>
    </v-sheet>
  </div>
</template>

<script>
import { mdiBookOutline, mdiPlusBoxOutline } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'LogBookIndoorSmallFigures',

  setup () {
    return {
      mdiBookOutline,
      mdiPlusBoxOutline
    }
  },

  data () {
    return {
      figures: null,
      loadingFigures: true
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      this.loadingFigures = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/log_books/indoors/figures')
        .then((resp) => {
          this.figures = resp.data
        })
        .finally(() => {
          this.loadingFigures = false
        })
    }
  }
}
</script>
