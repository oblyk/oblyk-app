<template>
  <v-select
    v-model="routeSort"
    :items="sortItems"
    item-title="text"
    item-value="value"
    :prepend-inner-icon="mdiSortAscending"
    variant="outlined"
    hide-details
    :label="$t('components.cragRoute.sortRouteLabel')"
    @update:model-value="onChange()"
  />
</template>

<script>
import { mdiSortAscending } from '@mdi/js'
export default {
  name: 'CragRouteSort',
  props: {
    modelValue: {
      type: String,
      required: true
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiSortAscending
    }
  },

  data () {
    return {
      routeSort: this.modelValue || 'difficulty_desc',
      sortItems: [
        { text: this.$t('components.cragRoute.sort.difficulty_desc'), value: 'difficulty_desc' },
        { text: this.$t('components.cragRoute.sort.difficulty_asc'), value: 'difficulty_asc' },
        { text: this.$t('components.cragRoute.sort.name'), value: 'name' },
        { text: this.$t('components.cragRoute.sort.note'), value: 'note' }
      ]
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.routeSort)
    }
  }
}
</script>
