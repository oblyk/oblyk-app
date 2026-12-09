<template>
  <v-select
    ref="anchorInput"
    v-model="anchor"
    v-disabled-icon-focus
    :items="anchors"
    item-title="text"
    :hide-details="hideDetails"
    :density="dense ? 'compact' : undefined"
    item-value="value"
    :prepend-inner-icon="mdiSourceFork"
    :label="$t('components.input.anchorType')"
    variant="outlined"
    :tabindex="tabindex"
    clearable
    @update:model-value="onChange"
    @focus="onFocus"
  />
</template>

<script>
import { mdiSourceFork } from '@mdi/js'
import { InputHelpers } from '@/mixins/InputHelpers'

export default {
  name: 'AnchorInput',
  mixins: [InputHelpers],
  props: {
    modelValue: {
      type: String,
      default: null
    },
    dense: {
      type: Boolean,
      default: false
    },
    hideDetails: {
      type: Boolean,
      default: false
    },
    tabindex: {
      type: Number,
      default: null
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiSourceFork
    }
  },

  data () {
    return {
      anchors: [
        { text: this.$t('models.anchorType.bolted_anchor_chains'), value: 'bolted_anchor_chains' },
        { text: this.$t('models.anchorType.bolted_anchor_no_chains'), value: 'bolted_anchor_no_chains' },
        { text: this.$t('models.anchorType.pigtail_anchors'), value: 'pigtail_anchors' },
        { text: this.$t('models.anchorType.traditional_anchor'), value: 'traditional_anchor' },
        { text: this.$t('models.anchorType.no_anchor'), value: 'no_anchor' }
      ],
      anchor: this.modelValue
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.anchor)
    },

    onFocus () {
      this.$refs.anchorInput.isMenuActive = true
    }
  }
}
</script>
