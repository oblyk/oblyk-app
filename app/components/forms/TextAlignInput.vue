<template>
  <v-select
    v-model="textAlign"
    :items="textAlignsList"
    item-value="value"
    item-title="text"
    :label="$t('components.input.textAlign')"
    :hide-details="hideDetails"
    :density="dense ? 'compact' : undefined"
    variant="outlined"
    clearable
    @update:model-value="onChange"
  />
</template>

<script>
export default {
  name: 'TextAlignInput',
  props: {
    modelValue: {
      type: String,
      required: true
    },
    hideDetails: {
      type: Boolean,
      default: false
    },
    dense: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      textAlignsList: [
        { text: this.$t('models.textAlignes.left'), value: 'left' },
        { text: this.$t('models.textAlignes.right'), value: 'right' },
        { text: this.$t('models.textAlignes.center'), value: 'center' }
      ],
      textAlign: this.modelValue
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.textAlign)
    }
  }
}
</script>
