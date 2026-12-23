<template>
  <v-select
    v-model="seasons"
    :items="seasonsList"
    item-title="text"
    item-value="value"
    chips
    clearable
    :label="$t('components.input.seasons')"
    multiple
    variant="outlined"
    @update:model-value="onChange()"
  />
</template>
<script>
export default {
  name: 'SeasonInput',
  props: {
    modelValue: {
      type: Array,
      default: null
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      seasonsList: [
        { text: this.$t('models.seasons.summer'), value: 'summer' },
        { text: this.$t('models.seasons.autumn'), value: 'autumn' },
        { text: this.$t('models.seasons.winter'), value: 'winter' },
        { text: this.$t('models.seasons.spring'), value: 'spring' }
      ],
      seasons: this.modelValue
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.seasons)
    }
  }
}
</script>
