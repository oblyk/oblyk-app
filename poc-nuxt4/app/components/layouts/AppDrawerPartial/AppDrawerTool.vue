<!-- Port Vuetify 4 de components/layouts/AppDrawerPartial/AppDrawerTool.vue -->
<template>
  <v-list-group value="tools">
    <template #activator="{ props }">
      <v-list-item
        v-bind="props"
        :prepend-icon="mdiTools"
        :title="$t('components.layout.appDrawer.tools')"
      />
    </template>

    <v-list-item
      to="/glossary"
      :prepend-icon="mdiBookOpenVariant"
      :title="$t('components.word.title')"
    />

    <v-list-item
      to="/grades"
      :prepend-icon="mdiNumeric7BoxMultiple"
      :title="$t('common.pages.grade.title')"
    />

    <!-- Admin tool -->
    <client-only>
      <template v-if="$auth.loggedIn && $auth.user.super_admin">
        <v-list-subheader inset>
          {{ $t('components.layout.appDrawer.subHeaders.admin') }}
        </v-list-subheader>
        <v-list-item
          to="/gym-administrations"
          :prepend-icon="mdiOfficeBuilding"
          title="Les salles"
        />
      </template>
    </client-only>
  </v-list-group>
</template>

<script>
import {
  mdiTools,
  mdiBookOpenVariant,
  mdiNumeric7BoxMultiple,
  mdiOfficeBuilding
} from '@mdi/js'

export default {
  name: 'AppDrawerTool',

  data () {
    return {
      mdiTools,
      mdiBookOpenVariant,
      mdiNumeric7BoxMultiple,
      mdiOfficeBuilding
    }
  }
}
</script>
