<template>
  <span
    v-if="note !== null"
    :title="noteLabel(note)"
    class="route-note"
  >
    <span v-if="note === 0">
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
    </span>
    <span v-if="note === 1">
      <v-icon :color="color" size="x-small">{{ mdiStarHalfFull }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
    </span>
    <span v-if="note === 2">
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
    </span>
    <span v-if="note === 3">
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarHalfFull }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
    </span>
    <span v-if="note === 4">
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarOutline }}</v-icon>
    </span>
    <span v-if="note === 5">
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStarHalfFull }}</v-icon>
    </span>
    <span v-if="note === 6">
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
      <v-icon :color="color" size="x-small">{{ mdiStar }}</v-icon>
    </span>
  </span>
</template>

<script>
import { mdiStarOutline, mdiStarHalfFull, mdiStar } from '@mdi/js'
import { NoteHelpers } from '~/mixins/NoteHelpers'

export default {
  name: 'Note',
  mixins: [NoteHelpers],
  props: {
    note: {
      type: Number,
      required: true
    },
    color: {
      type: String,
      default: null
    }
  },

  setup () {
    return {
      mdiStarOutline,
      mdiStarHalfFull,
      mdiStar
    }
  }
}
</script>

<style lang="scss" scoped>
.route-note {
  .v-icon {
    vertical-align: middle;
  }
}
</style>
