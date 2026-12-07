<!-- Port Vuetify 4 : absolute → contained, :value → :model-value, contenu centré par classes -->
<template>
  <v-overlay
    contained
    persistent
    class="align-center justify-center"
    :class="rounded ? 'rounded' : ''"
    :model-value="overlay"
  >
    <!-- unprogressable loader -->
    <v-progress-circular
      v-if="!progressable"
      indeterminate
      size="64"
    />

    <!-- progressable loader -->
    <v-progress-circular
      v-if="progressable && progressValue < 100"
      :model-value="progressValue"
      size="64"
    >
      {{ progressValue }}%
    </v-progress-circular>
    <p
      v-if="progressable && progressValue === 100"
      class="text-center"
    >
      {{ $t('components.photo.imageOptimization') }}
    </p>
  </v-overlay>
</template>
<script>
export default {
  name: 'OverlayForm',
  props: {
    overlay: Boolean,
    progressValue: {
      type: Number,
      default: null
    },
    progressable: {
      type: Boolean,
      default: false
    },
    rounded: {
      type: Boolean,
      default: false
    }
  }
}
</script>
