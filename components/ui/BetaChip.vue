<template>
  <v-chip
    color="blue"
    class="font-weight-medium white--text"
    small
  >
    <v-icon small left>
      {{ mdiFlask }}
    </v-icon>
    Beta
  </v-chip>
</template>

<script>
import { mdiFlask } from '@mdi/js'

export default {
  name: 'BetaChip',
  data () {
    return {
      mdiFlask
    }
  }
}
</script>
