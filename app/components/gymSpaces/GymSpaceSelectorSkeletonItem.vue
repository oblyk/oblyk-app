<template>
  <div class="text-center">
    <v-avatar
      size="70"
      class="gym-space-skeleton-avatar"
    >
      <v-skeleton-loader type="avatar" />
    </v-avatar>
    <!-- Same markup as a space name in GymSpaceSelector (text-truncate included: it changes the block baseline), so the block lines up the same way; the bar is laid over it -->
    <div class="gym-space-skeleton-label-row">
      <p class="text-truncate text-center">
        <small>&nbsp;</small>
      </p>
      <div class="gym-space-skeleton-label" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'GymSpaceSelectorSkeletonItem'
}
</script>

<style scoped lang="scss">
.gym-space-skeleton-avatar {
  border-style: solid;
  border-width: 4px;
  :deep(.v-skeleton-loader__avatar) {
    height: 62px;
    width: 62px;
  }
}
.gym-space-skeleton-label-row {
  position: relative;
}
.gym-space-skeleton-label {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 50px;
  height: 12px;
  border-radius: 6px;
  transform: translate(-50%, -50%);
  background: rgba(var(--v-theme-on-surface), var(--v-border-opacity));
}
.v-theme--light .gym-space-skeleton-avatar {
  border-color: rgb(220, 220, 225);
  background-color: rgb(240, 240, 245);
}
.v-theme--dark .gym-space-skeleton-avatar {
  border-color: rgb(57, 57, 57);
  background-color: rgb(37, 37, 37);
}
</style>
