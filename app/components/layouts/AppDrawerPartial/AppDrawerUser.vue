<template>
  <v-list
    v-if="$auth.loggedIn"
    nav
    density="compact"
  >
    <v-list-subheader class="mt-0">
      {{ $t('components.layout.appDrawer.subHeaders.mySpace') }}
    </v-list-subheader>

    <v-list-item
      to="/home"
      exact
    >
      <template #prepend>
        <v-icon>
          {{ mdiHomeOutline }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.user.home') }}
      </v-list-item-title>
    </v-list-item>

    <v-list-group value="ascents">
      <template #activator="{ props }">
        <v-list-item
          v-bind="props"
          :prepend-icon="mdiBookOutline"
          :title="$t('components.layout.appDrawer.user.ascents.title')"
        />
      </template>

      <v-list-item to="/home/ascents/outdoor">
        <template #prepend>
          <v-icon>
            {{ mdiTerrain }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.user.ascents.outdoor') }}
        </v-list-item-title>
      </v-list-item>

      <v-list-item to="/home/ascents/indoor">
        <template #prepend>
          <v-icon>
            {{ mdiOfficeBuildingMarker }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.user.ascents.indoor') }}
        </v-list-item-title>
      </v-list-item>

      <v-list-item to="/home/climbing-sessions">
        <template #prepend>
          <v-icon>
            {{ mdiTimelineText }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.user.ascents.session') }}
        </v-list-item-title>
      </v-list-item>
    </v-list-group>

    <v-list-item to="/home/favorites/crags">
      <template #prepend>
        <v-icon>
          {{ mdiStarOutline }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.user.favorites') }}
      </v-list-item-title>
    </v-list-item>

    <v-list-item to="/home/messenger">
      <template #prepend>
        <v-icon>
          {{ mdiMessageTextOutline }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.user.messenger') }}
      </v-list-item-title>
    </v-list-item>

    <v-list-item to="/home/guide-books">
      <template #prepend>
        <v-icon>
          {{ mdiBookshelf }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.user.guideBooks') }}
      </v-list-item-title>
    </v-list-item>

    <v-list-item :to="`/maps/my-map`">
      <template #prepend>
        <v-icon>
          {{ mdiMap }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.user.myMap') }}
      </v-list-item-title>
    </v-list-item>
  </v-list>
</template>

<script>
import {
  mdiHomeOutline,
  mdiMessageTextOutline,
  mdiBookOutline,
  mdiAccountStarOutline,
  mdiStarOutline,
  mdiBookshelf,
  mdiMap,
  mdiTerrain,
  mdiOfficeBuildingMarker,
  mdiTimelineText
} from '@mdi/js'

export default {
  name: 'AppDrawerUser',

  setup () {
    return {
      mdiHomeOutline,
      mdiMessageTextOutline,
      mdiBookOutline,
      mdiAccountStarOutline,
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
