<!-- Port Vuetify 4 de components/crags/ClimbingStyleCragChips.vue -->
<template>
  <div class="d-inline">
    <!-- Sport climbing -->
    <v-chip
      v-if="crag.sport_climbing"
      variant="outlined"
      class="mr-1 mb-1"
    >
      <v-icon :icon="oblykClimbSportClimbing" color="#3a71c7" size="small" start />
      {{ $t('models.crag.sport_climbing') }}
    </v-chip>

    <!-- Bouldering -->
    <v-chip
      v-if="crag.bouldering"
      variant="outlined"
      class="mr-1 mb-1"
    >
      <v-icon :icon="oblykClimbBoulder" color="#ffcb00" size="small" start />
      {{ $t('models.crag.bouldering') }}
    </v-chip>

    <!-- Multi pitch -->
    <v-chip
      v-if="crag.multi_pitch"
      variant="outlined"
      class="mr-1 mb-1"
    >
      <v-icon :icon="oblykClimbMultiPitch" color="#ff5656" size="small" start />
      {{ $t('models.crag.multi_pitch') }}
    </v-chip>

    <!-- Trad Climbing -->
    <v-chip
      v-if="crag.trad_climbing"
      variant="outlined"
      class="mr-1 mb-1"
    >
      <v-icon :icon="oblykClimbTrad" color="#e92b2b" size="small" start />
      {{ $t('models.crag.trad_climbing') }}
    </v-chip>

    <!-- Aid Climbing -->
    <v-chip
      v-if="crag.aid_climbing"
      variant="outlined"
      class="mr-1 mb-1"
    >
      <v-icon :icon="oblykClimbAid" color="#d40000" size="small" start />
      {{ $t('models.crag.aid_climbing') }}
    </v-chip>

    <!-- Deep Water -->
    <v-chip
      v-if="crag.deep_water"
      variant="outlined"
      class="mr-1 mb-1"
    >
      <v-icon :icon="oblykClimbDeepWater" color="#86ccdd" size="small" start />
      {{ $t('models.crag.deep_water') }}
    </v-chip>

    <!-- Via Ferrata -->
    <v-chip
      v-if="crag.via_ferrata"
      variant="outlined"
      class="mr-1 mb-1"
    >
      <v-icon :icon="oblykClimbViaFerrata" color="#3cc770" size="small" start />
      {{ $t('models.crag.via_ferrata') }}
    </v-chip>
  </div>
</template>

<script>
import {
  oblykClimbSportClimbing,
  oblykClimbBoulder,
  oblykClimbMultiPitch,
  oblykClimbTrad,
  oblykClimbAid,
  oblykClimbDeepWater,
  oblykClimbViaFerrata
} from '~/assets/oblyk-icons'

export default {
  name: 'ClimbingStyleCragChips',
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      oblykClimbSportClimbing,
      oblykClimbBoulder,
      oblykClimbMultiPitch,
      oblykClimbTrad,
      oblykClimbAid,
      oblykClimbDeepWater,
      oblykClimbViaFerrata
    }
  }
}
</script>
