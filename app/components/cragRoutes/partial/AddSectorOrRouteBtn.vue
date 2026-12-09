<template>
  <div>
    <v-tooltip
      v-if="!cragSector"
      location="bottom"
    >
      <template #activator="{ props }">
        <v-btn
          :to="`${crag.app_path}/sectors/new`"
          color="primary"
          variant="text"
          size="small"
          v-bind="props"
        >
          <v-icon size="small" class="mr-1">
            {{ mdiShapeSquarePlus }}
          </v-icon>
          {{ $t('actions.newSector') }}
        </v-btn>
      </template>
      <span>
        {{ $t('actions.addSector') }}
      </span>
    </v-tooltip>
    <v-tooltip location="bottom">
      <template #activator="{ props }">
        <v-btn
          :to="newRoutePath()"
          color="primary"
          size="small"
          variant="text"
          class="ml-3"
          v-bind="props"
        >
          <v-icon size="small" class="mr-1">
            {{ mdiSourceBranchPlus }}
          </v-icon>
          <span>
            {{ $t('actions.newRoute') }}
          </span>
        </v-btn>
      </template>
      <span>
        {{ $t('actions.addRoute') }}
      </span>
    </v-tooltip>
  </div>
</template>

<script>
import { mdiShapeSquarePlus, mdiSourceBranchPlus } from '@mdi/js'
export default {
  name: 'AddSectorOrRouteBtn',
  props: {
    crag: {
      type: Object,
      default: null
    },
    cragSector: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiShapeSquarePlus,
      mdiSourceBranchPlus
    }
  },

  methods: {
    newRoutePath () {
      if (this.cragSector) {
        return `${this.cragSector.crag.app_path}/sectors/${this.cragSector.id}/${this.cragSector.slug_name}/routes/new`
      } else {
        return `${this.crag.app_path}/routes/new`
      }
    }
  }
}
</script>
