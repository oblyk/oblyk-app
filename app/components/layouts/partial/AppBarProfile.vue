<template>
  <div v-if="$auth.loggedIn">
    <v-list-item>
      <v-list-item-title class="font-weight-bold">
        {{ $auth.user.first_name }}
      </v-list-item-title>
    </v-list-item>
    <v-divider />

    <!-- Messenger -->
    <v-list-item to="/home/messenger">
      <template #prepend>
        <v-icon>
          {{ mdiForum }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appBar.user.messenger') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Avatar -->
    <v-list-item to="/home/settings/avatar">
      <template #prepend>
        <v-icon>
          {{ mdiAccountCircle }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appBar.user.avatar') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Avatar -->
    <v-list-item to="/home/settings/banner">
      <template #prepend>
        <v-icon>
          {{ mdiPanorama }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appBar.user.banner') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Settings -->
    <v-list-item to="/home/settings">
      <template #prepend>
        <v-icon>
          {{ mdiCog }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appBar.user.settings') }}
      </v-list-item-title>
    </v-list-item>
    <v-divider />
    <v-list-item :to="`/climbers/${$auth.user.slug_name}`">
      <template #prepend>
        <v-icon>
          {{ mdiEarth }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.user.seeMyPublicProfile') }}
      </v-list-item-title>
    </v-list-item>
    <v-divider />
  </div>
</template>

<script>
import { mdiForum, mdiAccountCircle, mdiPanorama, mdiCog, mdiEarth } from '@mdi/js'

export default {
  name: 'AppBarProfil',

  setup () {
    return {
      mdiForum,
      mdiAccountCircle,
      mdiPanorama,
      mdiCog,
      mdiEarth
    }
  }
}
</script>
