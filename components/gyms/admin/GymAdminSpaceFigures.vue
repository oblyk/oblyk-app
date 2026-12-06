<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title class="pb-1">
      <v-icon left>
        {{ mdiMap }}
      </v-icon>
      {{ $t('components.gymAdmin.spaces') }}
      <v-spacer v-if="gymAuthCan(gym, 'manage_space')" />
      <v-btn
        v-if="gymAuthCan(gym, 'manage_space')"
        :to="`${gym.app_paths.admin}/tree-structures`"
        icon
      >
        <v-icon>
          {{ mdiCogOutline }}
        </v-icon>
      </v-btn>
    </v-card-title>
    <v-card-text class="text-center pb-1">
      <gym-space-selector :gym="gym" />
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        v-if="gymAuthCan(gym, 'manage_space')"
        :to="newSpacePath"
        text
        :icon="gym.gym_spaces.length > 0"
        outlined
      >
        <v-icon :left="gym.gym_spaces.length === 0">
          {{ mdiPlus }}
        </v-icon>
        <span v-if="gym.gym_spaces.length === 0">
          {{ $t('actions.addSpace') }}
        </span>
      </v-btn>
      <v-btn
        v-if="gym.gym_spaces.length > 0"
        :to="gym.app_paths.public_space"
        elevation="0"
        color="primary"
      >
        <v-icon left>
          {{ mdiSourceBranch }}
        </v-icon>
        {{ $t('components.gym.guidebook') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mdiMap, mdiPlus, mdiCogOutline, mdiSourceBranch } from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import GymSpaceSelector from '~/components/gymSpaces/GymSpaceSelector.vue'

export default {
  name: 'GymAdminSpaceFigures',
  components: { GymSpaceSelector },
  mixins: [GymRolesHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      mdiMap,
      mdiPlus,
      mdiCogOutline,
      mdiSourceBranch
    }
  },

  computed: {
    newSpacePath () {
      return this.gym.gym_spaces.length === 0 ? `${this.gym.app_paths.admin}/first-space` : `${this.gym.app_path}/spaces/new`
    }
  }
}
</script>
