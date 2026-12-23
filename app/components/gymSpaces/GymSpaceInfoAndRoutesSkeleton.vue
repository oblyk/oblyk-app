<template>
  <!-- Same layout as GymSpaceInfoAndRoutes, filled with what the gym data already gives while the space loads -->
  <v-sheet
    class="pb-4 border-right gym-space-card-skeleton"
    :elevation="$vuetify.display.mobile ? 24 : 0"
    :class="$vuetify.display.mobile ? '--mobile-interface rounded border-top' : '--desktop-interface'"
  >
    <div
      v-if="$vuetify.display.mobile"
      class="scroll-encourage"
    >
      <div />
    </div>

    <div class="border-bottom pl-2 mb-2 d-flex align-center">
      <h3
        v-if="gym.gym_spaces.length > 1"
        class="py-1"
      >
        <template v-if="gymSpaceSummary">
          {{ gymSpaceSummary.name }}
        </template>
        <v-skeleton-loader
          v-else
          type="text"
          width="100"
          class="d-inline-block"
        />
        <small class="font-weight-regular text-lowercase">
          , {{ $t('components.gym.guidebook') }}
        </small>
      </h3>
      <h3 v-else class="py-1">
        {{ $t('components.gym.guidebook') }}
      </h3>
    </div>

    <!-- Space selector -->
    <gym-space-selector-skeleton
      v-if="gym.gym_spaces.length > 1 || gym.active_spray_walls?.length > 0"
      class="mt-2 px-1"
      :gym="gym"
    />

    <!-- Sort and filters -->
    <div class="d-flex mt-4 mb-2 py-1 px-2 border-bottom align-center gym-space-skeleton-sort">
      <v-skeleton-loader
        type="text"
        width="170"
      />
      <v-skeleton-loader
        type="text"
        width="80"
        class="ml-auto mr-2"
      />
    </div>

    <!-- Route list -->
    <gym-route-list-skeleton class="px-2" />
  </v-sheet>
</template>

<script>
import GymSpaceSelectorSkeleton from '~/components/gymSpaces/GymSpaceSelectorSkeleton'
import GymRouteListSkeleton from '~/components/gymRoutes/GymRouteListSkeleton'

export default {
  name: 'GymSpaceInfoAndRoutesSkeleton',
  components: {
    GymSpaceSelectorSkeleton,
    GymRouteListSkeleton
  },

  props: {
    gym: {
      type: Object,
      required: true
    },
    gymSpaceId: {
      type: [Number, String],
      required: true
    }
  },

  computed: {
    gymSpaceSummary () {
      return this.gym.gym_spaces.find(space => space.id === parseInt(this.gymSpaceId)) || null
    }
  }
}
</script>

<style lang="scss" scoped>
.gym-space-card-skeleton.--mobile-interface { min-height: calc(100vh - 44px); }
.gym-space-card-skeleton.--desktop-interface { min-height: calc(100vh - 64px); }
.gym-space-skeleton-sort {
  height: 45px;
  :deep(.v-skeleton-loader) {
    background: transparent;
  }
  :deep(.v-skeleton-loader__text) {
    margin: 0;
  }
}
.scroll-encourage {
  padding-top: 5px;
  div {
    margin-left: auto;
    margin-right: auto;
    width: 30px;
    height: 5px;
    border-radius: 3px;
    background-color: rgb(155, 155, 155, 0.3);
  }
}
</style>
