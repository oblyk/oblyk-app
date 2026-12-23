<template>
  <div class="d-inline">
    <!-- Sport climbing -->
    <v-chip
      v-if="crag.sport_climbing"
      variant="outlined"
    >
      <v-icon color="#3a71c7" size="small" start>
        {{ oblykClimbSportClimbing }}
      </v-icon>
      {{ $t('models.crag.sport_climbing') }}
    </v-chip>

    <!-- Bouldering -->
    <v-chip
      v-if="crag.bouldering"
      variant="outlined"
    >
      <v-icon color="#ffcb00" size="small" start>
        {{ oblykClimbBoulder }}
      </v-icon>
      {{ $t('models.crag.bouldering') }}
    </v-chip>

    <!-- Multi pitch -->
    <v-chip
      v-if="crag.multi_pitch"
      variant="outlined"
    >
      <v-icon color="#ff5656" size="small" start>
        {{ oblykClimbMultiPitch }}
      </v-icon>
      {{ $t('models.crag.multi_pitch') }}
    </v-chip>

    <!-- Trad Climbing -->
    <v-chip
      v-if="crag.trad_climbing"
      variant="outlined"
    >
      <v-icon color="#e92b2b" size="small" start>
        {{ oblykClimbTrad }}
      </v-icon>
      {{ $t('models.crag.trad_climbing') }}
    </v-chip>

    <!-- Aid Climbing -->
    <v-chip
      v-if="crag.aid_climbing"
      variant="outlined"
    >
      <v-icon color="#d40000" size="small" start>
        {{ oblykClimbAid }}
      </v-icon>
      {{ $t('models.crag.aid_climbing') }}
    </v-chip>

    <!-- Deep Water -->
    <v-chip
      v-if="crag.deep_water"
      variant="outlined"
    >
      <v-icon color="#86ccdd" size="small" start>
        {{ oblykClimbDeepWater }}
      </v-icon>
      {{ $t('models.crag.deep_water') }}
    </v-chip>

    <!-- Via Ferrata -->
    <v-chip
      v-if="crag.via_ferrata"
      variant="outlined"
    >
      <v-icon color="#3cc770" size="small" start>
        {{ oblykClimbViaFerrata }}
      </v-icon>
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

  setup () {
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
