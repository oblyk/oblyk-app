<template>
  <div class="pt-10 pb-5">
    <p class="text-center mb-4">
      <v-icon size="x-large">
        {{ mdiVectorPolygon }}
      </v-icon>
    </p>
    <p class="text-center mb-4">
      {{ $t('components.gymSector.clicOnPlan') }}
    </p>
    <p class="text-center mb-4">
      {{ $t('components.gymSector.clicOnFinish') }}
    </p>
    <p class="text-center mt-10 mb-4">
      <v-btn
        variant="outlined"
        color="primary"
        @click="stopEditingSectorPolygon()"
      >
        {{ $t('actions.finish') }}
      </v-btn>
    </p>
  </div>
</template>

<script>
import { mdiVectorPolygon } from '@mdi/js'

export default {
  name: 'GymSectorEditingPlan',

  setup () {
    return {
      mdiVectorPolygon
    }
  },

  methods: {
    stopEditingSectorPolygon () {
      this.$bus.emit('showEditingExplain', false)
      this.$bus.emit('stopEditingSectorPolygon')
    }
  }
}
</script>
