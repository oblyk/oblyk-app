<template>
  <v-select
    ref="boltInput"
    v-model="bolt"
    v-disabled-icon-focus
    :items="bolts"
    item-title="text"
    item-value="value"
    :hide-details="hideDetails"
    :prepend-inner-icon="mdiNut"
    :label="$t('components.input.boltType')"
    variant="outlined"
    :tabindex="tabindex"
    :density="dense ? 'compact' : undefined"
    clearable
    @focus="onFocus"
    @update:model-value="onChange"
  />
</template>

<script>
import { mdiNut } from '@mdi/js'
import { InputHelpers } from '@/mixins/InputHelpers'

export default {
  name: 'BoltInput',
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
      mdiNut
    }
  },

  data () {
    return {
      bolts: [
        { text: this.$t('models.boltType.forged_eye_bolts'), value: 'forged_eye_bolts' },
        { text: this.$t('models.boltType.bolt_hangers'), value: 'bolt_hangers' },
        { text: this.$t('models.boltType.open_staple_bolts'), value: 'open_staple_bolts' },
        { text: this.$t('models.boltType.staple_u_bolts'), value: 'staple_u_bolts' },
        { text: this.$t('models.boltType.no_bolts'), value: 'no_bolts' }
      ],
      bolt: this.modelValue
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.bolt)
    },

    onFocus () {
      this.$refs.boltInput.isMenuActive = true
    }
  }
}
</script>
