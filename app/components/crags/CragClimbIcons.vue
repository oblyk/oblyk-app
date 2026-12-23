<template>
  <div class="d-inline-block" style="line-height: 1em">
    <v-icon
      v-if="crag.aid_climbing"
      size="small"
    >
      {{ oblykClimbAid }}
    </v-icon>
    <v-icon
      v-if="crag.bouldering"
      size="small"
    >
      {{ oblykClimbBoulder }}
    </v-icon>
    <v-icon
      v-if="crag.deep_water"
      size="small"
    >
      {{ oblykClimbDeepWater }}
    </v-icon>
    <v-icon
      v-if="crag.multi_pitch"
      size="small"
    >
      {{ oblykClimbMultiPitch }}
    </v-icon>
    <v-icon
      v-if="crag.sport_climbing"
      size="small"
    >
      {{ oblykClimbSportClimbing }}
    </v-icon>
    <v-icon
      v-if="crag.trad_climbing"
      size="small"
    >
      {{ oblykClimbTrad }}
    </v-icon>
    <v-icon
      v-if="crag.via_ferrata"
      size="small"
    >
      {{ oblykClimbViaFerrata }}
    </v-icon>
  </div>
</template>

<script>
import {
  oblykClimbAid,
  oblykClimbBoulder,
  oblykClimbDeepWater,
  oblykClimbMultiPitch,
  oblykClimbSportClimbing,
  oblykClimbTrad,
  oblykClimbViaFerrata
} from '~/assets/oblyk-icons'

export default {
  name: 'CragClimbIcons',
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      oblykClimbAid,
      oblykClimbBoulder,
      oblykClimbDeepWater,
      oblykClimbMultiPitch,
      oblykClimbSportClimbing,
      oblykClimbTrad,
      oblykClimbViaFerrata
    }
  }
}
</script>
