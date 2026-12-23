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
      <!-- Edit gym space -->
      <v-list-item
        v-if="gymAuthCan(gym, 'manage_space')"
        link
        :to="`${gymSpace.app_path}/edit`"
      >
        <template #prepend>
          <v-icon>{{ mdiPencil }}</v-icon>
        </template>
          <v-list-item-title>
            {{ $t('actions.edit') }}
          </v-list-item-title>
      </v-list-item>

      <!-- Change space plan -->
      <v-list-item
        v-if="gymAuthCan(gym, 'manage_space') && gymSpace.representation_type === '2d_picture'"
        link
        :to="`${gymSpace.app_path}/upload-plan`"
      >
        <template #prepend>
          <v-icon>{{ mdiMap }}</v-icon>
        </template>
          <v-list-item-title>
            {{ $t('actions.changePlan') }}
          </v-list-item-title>
      </v-list-item>

      <!-- Change space 3D -->
      <v-list-item
        v-if="gymAuthCan(gym, 'manage_space')"
        link
        :to="`${gym.app_paths.admin}/spaces/${gymSpace.id}/edit-three-d`"
      >
        <template #prepend>
          <v-icon>{{ mdiCube }}</v-icon>
        </template>
          <v-list-item-title>
            {{ $t('actions.edit3d') }}
          </v-list-item-title>
      </v-list-item>

      <v-list-item
        v-if="gymAuthCan(gym, 'manage_space')"
        link
        @click="$bus.emit('showEditingSectorColor', true)"
      >
          <v-list-item-title>
            <v-icon
              start
              class="mr-7"
              :color="gymSpace.sectors_color || 'primary'"
            >
              {{ mdiFormatColorFill }}
            </v-icon>
            {{ $t('models.gymSpace.sectors_color') }}
          </v-list-item-title>
      </v-list-item>

      <v-divider />

      <!-- New line -->
      <v-list-item
        v-if="gymAuthCan(gym, 'manage_opening')"
        link
        :to="`${gymSpace.app_path}/select-sector`"
      >
        <template #prepend>
          <v-icon>{{ mdiSourceBranchPlus }}</v-icon>
        </template>
          <v-list-item-title>
            {{ $t('actions.addLine') }}
          </v-list-item-title>
      </v-list-item>

      <!-- Create a new secteur -->
      <v-list-item
        v-if="gymAuthCan(gym, 'manage_space')"
        link
        :to="`${gymSpace.app_path}/sectors/new`"
      >
        <template #prepend>
          <v-icon>{{ mdiShapeSquarePlus }}</v-icon>
        </template>
          <v-list-item-title>
            {{ $t('actions.addSector') }}
          </v-list-item-title>
      </v-list-item>

      <!-- Create a new space -->
      <v-list-item
        v-if="gymAuthCan(gym, 'manage_space')"
        link
        :to="`${gymSpace.gym.app_path}/spaces/new`"
      >
        <template #prepend>
          <v-icon>{{ mdiMapPlus }}</v-icon>
        </template>
          <v-list-item-title>
            {{ $t('actions.createNewSpace') }}
          </v-list-item-title>
      </v-list-item>

      <v-divider />

      <v-list-item
        link
        :to="gym.app_paths.admin"
      >
        <template #prepend>
          <v-icon>{{ mdiViewDashboard }}</v-icon>
        </template>
          <v-list-item-title>
            Dashboard
          </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
import {
  mdiDotsVertical,
  mdiPencil,
  mdiMap,
  mdiSourceBranchPlus,
  mdiShapeSquarePlus,
  mdiMapPlus,
  mdiFormatColorFill,
  mdiViewDashboard,
  mdiCube
} from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'

export default {
  name: 'GymSpaceActionMenu',
  mixins: [GymRolesHelpers],
  props: {
    gymSpace: {
      type: Object,
      required: true
    },
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiDotsVertical,
      mdiPencil,
      mdiMap,
      mdiSourceBranchPlus,
      mdiShapeSquarePlus,
      mdiMapPlus,
      mdiFormatColorFill,
      mdiViewDashboard,
      mdiCube
    }
  }
}
</script>
