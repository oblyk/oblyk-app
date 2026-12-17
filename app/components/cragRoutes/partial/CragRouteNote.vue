<template>
  <span v-if="route.note" class="route-note">
    <note :note="route.note" />
    <small
      :title="`${route.note_count} ${$t('components.note.votes')}`"
      class="text-disabled ml-n1"
    >
      ({{ route.note_count }})
    </small>
  </span>
</template>

<script>
import Note from '@/components/notes/Note'

export default {
  name: 'CragRouteNote',
  components: { Note },
  props: {
    route: {
      type: Object,
      required: true
    }
  }
}
</script>
