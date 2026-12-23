<template>
  <v-list-item
    :class="bindClass"
    rounded="sm"
    class="pl-2"
    prepend-gap="10"
    :to="!callback ? gymSector.app_path : null"
  >
    <template #prepend>
      <v-avatar rounded="sm">
        <gym-sector-avatar :gym-sector="gymSector" />
      </v-avatar>
    </template>
      <v-list-item-title>
        <v-icon
          start
          size="small"
          color="primary"
        >
          {{ mdiTextureBox }}
        </v-icon>
        {{ gymSector.name }}
      </v-list-item-title>
      <v-list-item-subtitle>
        {{ gymSector.gym_space.name }}
      </v-list-item-subtitle>
  </v-list-item>
</template>
<script>
import { mdiTextureBox } from '@mdi/js'
import GymSectorAvatar from '~/components/gymSectors/GymSectorAvatar'

export default {
  name: 'GymSectorCard',
  components: { GymSectorAvatar },
  props: {
    gymSector: {
      type: Object,
      required: true
    },
    callback: {
      type: Function,
      default: null
    },
    bordered: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiTextureBox
    }
  },

  computed: {
    bindClass () {
      const classList = []
      if (this.bordered) {
        classList.push('border')
      }
      return classList.join(' ')
    }
  }
}
</script>
