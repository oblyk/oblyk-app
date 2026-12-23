<template>
  <v-menu location="left">
    <template #activator="{ props }">
      <v-btn
        icon
        variant="text"
        v-bind="props"
      >
        <v-icon>
          {{ mdiDotsVertical }}
        </v-icon>
      </v-btn>
    </template>
    <v-list>
      <!-- Edit spaces on 3D -->
      <v-list-item
        v-if="gymAuthCan(gym, 'manage_space')"
        link
        :to="`${gym.app_paths.admin}/spaces/edit-three-d`"
      >
        <template #prepend>
          <v-icon>{{ mdiCube }}</v-icon>
        </template>
          <v-list-item-title>
            {{ $t('actions.edit3d') }}
          </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
import {
  mdiDotsVertical,
  mdiCube
} from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'

export default {
  name: 'GymSpacesActionMenu',
  mixins: [GymRolesHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiDotsVertical,
      mdiCube
    }
  }
}
</script>
