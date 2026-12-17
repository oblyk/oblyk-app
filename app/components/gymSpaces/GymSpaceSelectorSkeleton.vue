<template>
  <!-- Mirrors the GymSpaceSelector layout (all-gym block, groups, ungrouped spaces, spray walls) from the gym data -->
  <div class="gym-space-selector-skeleton text-no-wrap overflow-x-auto">
    <template v-if="hasLayout">
      <div
        v-if="spacesCount > 1"
        class="gym-space-skeleton-block"
      >
        <gym-space-selector-skeleton-item />
      </div>
      <div
        v-for="group in groups"
        :key="`gym-space-skeleton-group-${group.id}`"
        class="d-inline-block gym-space-skeleton-group"
      >
        <p class="text-center mb-1">
          <small class="font-weight-bold">
            {{ group.name }}
          </small>
        </p>
        <div
          v-for="index in group.count"
          :key="`gym-space-skeleton-group-${group.id}-${index}`"
          class="gym-space-skeleton-block"
        >
          <gym-space-selector-skeleton-item />
        </div>
      </div>
      <div
        v-for="index in ungroupedCount + sprayWallsCount"
        :key="`gym-space-skeleton-ungrouped-${index}`"
        class="gym-space-skeleton-block"
      >
        <gym-space-selector-skeleton-item />
      </div>
    </template>
    <template v-else>
      <div
        v-for="index in 3"
        :key="`gym-space-skeleton-${index}`"
        class="gym-space-skeleton-block"
      >
        <gym-space-selector-skeleton-item />
      </div>
    </template>
  </div>
</template>

<script>
import GymSpaceSelectorSkeletonItem from '~/components/gymSpaces/GymSpaceSelectorSkeletonItem'

export default {
  name: 'GymSpaceSelectorSkeleton',
  components: { GymSpaceSelectorSkeletonItem },

  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  computed: {
    // Some callers pass a gym summary without the space list: fall back to a generic skeleton
    hasLayout () {
      return Array.isArray(this.gym.gym_spaces)
    },

    spaceIds () {
      return (this.gym.gym_spaces || []).map(space => space.id)
    },

    spacesCount () {
      return this.spaceIds.length
    },

    groups () {
      return (this.gym.gym_space_groups || [])
        .map(group => ({
          id: group.id,
          name: group.name,
          count: (group.gym_space_ids || []).filter(id => this.spaceIds.includes(id)).length
        }))
        .filter(group => group.count > 0)
    },

    ungroupedCount () {
      return this.spacesCount - this.groups.reduce((sum, group) => sum + group.count, 0)
    },

    sprayWallsCount () {
      return (this.gym.active_spray_walls || []).length
    }
  }
}
</script>

<style scoped lang="scss">
.gym-space-selector-skeleton {
  .gym-space-skeleton-block {
    display: inline-block;
    width: 80px;
  }
  .gym-space-skeleton-group {
    border-width: 3px;
    border-style: solid;
    border-radius: 6px;
    padding-left: 3px;
    padding-right: 3px;
    margin-right: 10px;
  }
}
.v-theme--light .gym-space-skeleton-group { border-color: rgb(240, 240, 245); }
.v-theme--dark .gym-space-skeleton-group { border-color: rgb(37, 37, 37); }
</style>
