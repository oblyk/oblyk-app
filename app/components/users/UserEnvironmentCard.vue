<template>
  <div>
    <p class="mb-1">
      <small class="font-weight-medium">
        <v-icon color="primary" start size="small" class="vertical-align-sub">
          {{ mdiViewDashboard }}
        </v-icon>
        {{ $t('common.environments') }}
      </small>
    </p>
    <v-card class="d-flex align-center mb-1 py-0" to="/outdoor">
      <div>
        <v-card-title class="pb-0">
          <v-icon color="primary" start>
            {{ mdiTerrain }}
          </v-icon>
          Outdoor
        </v-card-title>
        <v-card-subtitle class="text-body-small">
          {{ $t('common.figures.crags', { count: figures?.crags_count?.toLocaleString() ?? '...' }, figures?.crags_count) }} ·
          {{ $t('common.figures.cragRoutes', { count: figures?.crag_routes_count?.toLocaleString() ?? '...' }, figures?.crag_routes_count) }}
        </v-card-subtitle>
      </div>
      <v-spacer />
      <v-img
        src="/svg/outdoor-drawing-icon.svg"
        max-height="70"
        max-width="70"
        min-height="70"
        min-width="70"
      />
      <v-btn
        icon
        variant="text"
        color="primary"
        class="mr-2 ml-4"
      >
        <v-icon>
          {{ mdiArrowRight }}
        </v-icon>
      </v-btn>
    </v-card>
    <v-card class="d-flex align-center mb-1 py-0" to="/indoor">
      <div>
        <v-card-title class="pb-0">
          <v-icon color="primary" start>
            {{ oblykIndoor }}
          </v-icon>
          Indoor
        </v-card-title>
        <v-card-subtitle class="text-body-small">
          {{ $t('common.figures.gyms', { count: figures?.gyms_count?.toLocaleString() ?? '...' }, figures?.gyms_count) }} ·
          {{ $t('common.figures.gymGuideBooks', { count: figures?.gym_active_guides_count?.toLocaleString() ?? '...' }, figures?.gym_active_guides_count) }}
        </v-card-subtitle>
      </div>
      <v-spacer />
      <v-img
        src="/svg/indoor-drawing-icon.svg"
        max-height="70"
        max-width="70"
        min-height="70"
        min-width="70"
      />
      <v-btn
        icon
        variant="text"
        color="primary"
        class="mr-2 ml-4"
      >
        <v-icon>
          {{ mdiArrowRight }}
        </v-icon>
      </v-btn>
    </v-card>
    <v-card class="d-flex align-center py-0" to="/community">
      <div>
        <v-card-title class="pb-0">
          <v-icon color="primary" start>
            {{ oblykPartner }}
          </v-icon>
          {{ $t('common.community') }}
        </v-card-title>
        <v-card-subtitle class="text-body-small">
          {{ $t('common.figures.climbers', { count: figures?.climbers_count?.toLocaleString() ?? '...' }, figures?.climbers_count) }}
        </v-card-subtitle>
      </div>
      <v-spacer />
      <v-img
        src="/svg/community-drawing-icon.svg"
        max-height="70"
        max-width="70"
        min-height="70"
        min-width="70"
      />
      <v-btn
        icon
        variant="text"
        color="primary"
        class="mr-2 ml-4"
      >
        <v-icon>
          {{ mdiArrowRight }}
        </v-icon>
      </v-btn>
    </v-card>
  </div>
</template>
<script>

import { mdiViewDashboard, mdiTerrain, mdiArrowRight } from '@mdi/js'
import { oblykIndoor, oblykPartner } from '~/assets/oblyk-icons'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'UserEnvironmentCard',

  setup () {
    return {
      mdiViewDashboard,
      mdiTerrain,
      mdiArrowRight,
      oblykIndoor,
      oblykPartner
    }
  },

  data () {
    return {
      loading: true,
      figures: null
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .get(
          '/micro_stats',
          {
            figures: {
              climbers_count: true,
              gyms_count: true,
              gym_active_guides_count: true,
              crags_count: true,
              crag_routes_count: true
            }
          }
        )
        .then((resp) => {
          this.figures = resp.data
        })
        .finally(() => {
          this.loading = false
        })
    }
  }
}
</script>
