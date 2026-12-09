<template>
  <v-list
    nav
    density="compact"
  >
    <!-- Crags Map -->
    <v-list-item to="/find/crags">
      <template #prepend>
        <v-icon>
          {{ mdiTerrain }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.find.crag') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Gyms Map -->
    <v-list-item to="/find/gyms">
      <template #prepend>
        <v-icon>
          {{ mdiOfficeBuildingMarkerOutline }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.find.gym') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Partner search -->
    <v-list-item
      v-if="!$auth.loggedIn || !$auth.user.minor"
      to="/find/climbers"
    >
      <template #prepend>
        <v-icon>
          {{ mdiAccountGroupOutline }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.find.climbers.title') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Find a guide book -->
    <v-list-item to="/find/guide-books">
      <template #prepend>
        <v-icon>
          {{ mdiBookshelf }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.find.guideBook.title') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Find a contest -->
    <v-list-item to="/contests">
      <template #prepend>
        <v-icon>
          {{ mdiTrophy }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.find.contests') }}
      </v-list-item-title>
    </v-list-item>
  </v-list>
</template>

<script>
import {
  mdiTerrain,
  mdiOfficeBuildingMarkerOutline,
  mdiBookshelf,
  mdiAccountGroupOutline,
  mdiMap,
  mdiTrophy
} from '@mdi/js'

export default {
  name: 'AppDrawerFind',

  setup () {
    return {
      mdiTerrain,
      mdiOfficeBuildingMarkerOutline,
      mdiBookshelf,
      mdiAccountGroupOutline,
      mdiMap,
      mdiTrophy
    }
  }
}
</script>
