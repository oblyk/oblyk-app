<template>
  <v-chip
    v-if="arrayResults.length > 0"
    variant="outlined"
    class="mr-2"
    @click="callback(titleKey)"
  >
    <v-icon start>
      {{ icon }}
    </v-icon>
    {{ $t(`components.search.count.${titleKey}`, { count: arrayResults.length }, arrayResults.length) }}
  </v-chip>
</template>

<script>
export default {
  name: 'GlobalSearchChip',
  props: {
    arrayResult: {
      type: Array,
      required: true
    },
    titleKey: {
      type: String,
      required: true
    },
    icon: {
      type: String,
      required: true
    },
    callback: {
      type: Function,
      required: true
    }
  }
}
</script>
