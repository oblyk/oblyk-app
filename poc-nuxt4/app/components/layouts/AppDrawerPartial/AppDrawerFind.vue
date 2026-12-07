<!-- Port Vuetify 4 de components/layouts/AppDrawerPartial/AppDrawerFind.vue -->
<template>
  <v-list
    nav
    density="compact"
  >
    <!-- Crags Map -->
    <v-list-item
      to="/find/crags"
      :prepend-icon="mdiTerrain"
      :title="$t('components.layout.appDrawer.find.crag')"
    />

    <!-- Gyms Map -->
    <v-list-item
      to="/find/gyms"
      :prepend-icon="mdiOfficeBuildingMarkerOutline"
      :title="$t('components.layout.appDrawer.find.gym')"
    />

    <!-- Partner search -->
    <v-list-item
      v-if="!$auth.loggedIn || !$auth.user.minor"
      to="/find/climbers"
      :prepend-icon="mdiAccountGroupOutline"
      :title="$t('components.layout.appDrawer.find.climbers.title')"
    />

    <!-- Find a guide book -->
    <v-list-item
      to="/find/guide-books"
      :prepend-icon="mdiBookshelf"
      :title="$t('components.layout.appDrawer.find.guideBook.title')"
    />

    <!-- Find a contest -->
    <v-list-item
      to="/contests"
      :prepend-icon="mdiTrophy"
      :title="$t('components.layout.appDrawer.find.contests')"
    />
  </v-list>
</template>

<script>
import {
  mdiTerrain,
  mdiOfficeBuildingMarkerOutline,
  mdiBookshelf,
  mdiAccountGroupOutline,
  mdiTrophy
} from '@mdi/js'

export default {
  name: 'AppDrawerFind',

  data () {
    return {
      mdiTerrain,
      mdiOfficeBuildingMarkerOutline,
      mdiBookshelf,
      mdiAccountGroupOutline,
      mdiTrophy
    }
  }
}
</script>
