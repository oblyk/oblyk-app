<template>
  <v-menu>
    <template #activator="{ props }">
      <v-btn
        icon
        variant="text"
        size="small"
        v-bind="props"
      >
        <v-icon size="small">
          {{ mdiPlus }}
        </v-icon>
      </v-btn>
    </template>
    <v-list>
      <v-list-item
        :to="`/alerts/Crag/${crag.id}/new?redirect_to=${$route.fullPath}`"
      >
        <template #prepend>
          <v-icon>{{ mdiBellPlus }}</v-icon>
        </template>
        <v-list-item-title>{{ $t('actions.addAlert') }}</v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
import { mdiPlus, mdiBellPlus } from '@mdi/js'

export default {
  name: 'CragSuperAdminAction',
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPlus,
      mdiBellPlus
    }
  }
}
</script>
