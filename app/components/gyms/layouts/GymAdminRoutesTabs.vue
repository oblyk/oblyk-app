<template>
  <div class="d-flex">
    <v-btn color="indoor" variant="outlined" to="tables">
      <v-icon>
        {{ mdiTable }}
      </v-icon>
    </v-btn>
    <v-btn color="indoor" variant="outlined" to="statistics" class="mx-1">
      <v-icon>
        {{ mdiChartBar }}
      </v-icon>
    </v-btn>
    <v-btn color="indoor" variant="outlined" to="cross-statistics">
      <v-icon>
        {{ mdiTablePivot }}
      </v-icon>
    </v-btn>
  </div>
</template>

<script>
import {
  mdiArrowLeft,
  mdiArrowUpBoldHexagonOutline,
  mdiTable,
  mdiTablePivot,
  mdiChartBar
} from '@mdi/js'

export default {
  name: 'GymAdminRoutesTabs',
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiArrowLeft,
      mdiArrowUpBoldHexagonOutline,
      mdiTable,
      mdiTablePivot,
      mdiChartBar
    }
  }
}
</script>
