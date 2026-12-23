<template>
  <v-chip
    color="blue"
    class="font-weight-medium text-white"
    size="small"
    variant="flat"
  >
    <v-icon size="small" start>
      {{ mdiFlask }}
    </v-icon>
    Beta
  </v-chip>
</template>

<script>
import { mdiFlask } from '@mdi/js'

export default {
  name: 'BetaChip',
  setup () {
    return {
      mdiFlask
    }
  }
}
</script>
