<template>
  <!-- Mirrors a group separator (GymSectorSeparator, OpenedAtSeparator) followed by GymRouteListItem rows -->
  <div class="gym-route-list-skeleton">
    <div
      class="rounded-pill py-1 px-4 back-app-color mb-1 d-flex align-center gym-route-list-skeleton-sector"
    >
      <v-skeleton-loader
        type="text"
        width="120"
      />
    </div>
    <div
      v-for="index in count"
      :key="`gym-route-list-skeleton-${index}`"
      class="d-flex align-center pl-1 mb-1 gym-route-list-skeleton-item"
    >
      <v-skeleton-loader
        type="avatar"
        class="mr-2 gym-route-list-skeleton-avatar"
      />
      <div class="flex-grow-1">
        <div class="d-flex justify-end">
          <v-skeleton-loader
            type="text"
            width="90"
          />
        </div>
        <v-skeleton-loader
          type="text"
          width="110"
        />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GymRouteListSkeleton',

  props: {
    count: {
      type: Number,
      default: 5
    }
  }
}
</script>

<style scoped lang="scss">
.gym-route-list-skeleton {
  :deep(.v-skeleton-loader) {
    background: transparent;
  }
  :deep(.v-skeleton-loader__text) {
    margin: 4px 16px 4px 0;
  }
  .gym-route-list-skeleton-sector {
    min-height: 56px;
  }
  .gym-route-list-skeleton-item {
    height: 80px;
  }
  .gym-route-list-skeleton-avatar :deep(.v-skeleton-loader__avatar) {
    height: 64px;
    width: 64px;
    min-height: 64px;
    min-width: 64px;
    margin: 4px;
  }
}
</style>
