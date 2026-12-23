<template>
  <v-list-group value="tools">
    <template #activator="{ props }">
      <v-list-item
        v-bind="props"
        :prepend-icon="mdiTools"
        :title="$t('components.layout.appDrawer.tools')"
      />
    </template>

    <v-list-item to="/glossary">
      <template #prepend>
        <v-icon>
          {{ mdiBookOpenVariant }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.word.title') }}
      </v-list-item-title>
    </v-list-item>

    <v-list-item to="/grades">
      <template #prepend>
        <v-icon>
          {{ mdiNumeric7BoxMultiple }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('common.pages.grade.title') }}
      </v-list-item-title>
    </v-list-item>

    <!-- Admin tool -->
    <client-only
      v-if="$auth.loggedIn && $auth.user.super_admin"
    >
      <v-list-subheader inset>
        {{ $t('components.layout.appDrawer.subHeaders.admin') }}
      </v-list-subheader>
      <v-list-item to="/gym-administrations">
        <template #prepend>
          <v-icon>
            {{ mdiOfficeBuilding }}
          </v-icon>
        </template>
        <v-list-item-title>
          Les salles
        </v-list-item-title>
      </v-list-item>
    </client-only>
  </v-list-group>
</template>

<script>
import {
  mdiTools,
  mdiBookOpenVariant,
  mdiNumeric7BoxMultiple,
  mdiEmailMultiple,
  mdiOfficeBuilding
} from '@mdi/js'

export default {
  name: 'AppDrawerTool',

  setup () {
    return {
      mdiTools,
      mdiBookOpenVariant,
      mdiNumeric7BoxMultiple,
      mdiEmailMultiple,
      mdiOfficeBuilding
    }
  }
}
</script>
