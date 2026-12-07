<!-- Port Vuetify 4 de components/layouts/AppDrawerPartial/AppDrawerUser.vue
     v-list-group : l'activateur est un v-list-item qui reçoit `props` (plus de v-list-item-content) -->
<template>
  <v-list
    v-if="$auth.loggedIn"
    nav
    density="compact"
  >
    <v-list-subheader>
      {{ $t('components.layout.appDrawer.subHeaders.mySpace') }}
    </v-list-subheader>

    <v-list-item
      to="/home"
      exact
      :prepend-icon="mdiHomeOutline"
      :title="$t('components.layout.appDrawer.user.home')"
    />

    <v-list-group value="ascents">
      <template #activator="{ props }">
        <v-list-item
          v-bind="props"
          :prepend-icon="mdiBookOutline"
          :title="$t('components.layout.appDrawer.user.ascents.title')"
        />
      </template>

      <v-list-item
        to="/home/ascents/outdoor"
        :prepend-icon="mdiTerrain"
        :title="$t('components.layout.appDrawer.user.ascents.outdoor')"
      />

      <v-list-item
        to="/home/ascents/indoor"
        :prepend-icon="mdiOfficeBuildingMarker"
        :title="$t('components.layout.appDrawer.user.ascents.indoor')"
      />

      <v-list-item
        to="/home/climbing-sessions"
        :prepend-icon="mdiTimelineText"
        :title="$t('components.layout.appDrawer.user.ascents.session')"
      />
    </v-list-group>

    <v-list-item
      to="/home/favorites/crags"
      :prepend-icon="mdiStarOutline"
      :title="$t('components.layout.appDrawer.user.favorites')"
    />

    <v-list-item
      to="/home/messenger"
      :prepend-icon="mdiMessageTextOutline"
      :title="$t('components.layout.appDrawer.user.messenger')"
    />

    <v-list-item
      to="/home/guide-books"
      :prepend-icon="mdiBookshelf"
      :title="$t('components.layout.appDrawer.user.guideBooks')"
    />

    <v-list-item
      to="/maps/my-map"
      :prepend-icon="mdiMap"
      :title="$t('components.layout.appDrawer.user.myMap')"
    />
  </v-list>
</template>

<script>
import {
  mdiHomeOutline,
  mdiMessageTextOutline,
  mdiBookOutline,
  mdiStarOutline,
  mdiBookshelf,
  mdiMap,
  mdiTerrain,
  mdiOfficeBuildingMarker,
  mdiTimelineText
} from '@mdi/js'

export default {
  name: 'AppDrawerUser',

  data () {
    return {
      mdiHomeOutline,
      mdiMessageTextOutline,
      mdiBookOutline,
      mdiStarOutline,
      mdiBookshelf,
      mdiMap,
      mdiTerrain,
      mdiOfficeBuildingMarker,
      mdiTimelineText
    }
  }
}
</script>
