<template>
  <v-select
    ref="inclineInput"
    v-model="incline"
    v-disabled-icon-focus
    :items="inclines"
    item-title="text"
    item-value="value"
    :prepend-inner-icon="mdiAngleAcute"
    :label="$t('components.input.inclineType')"
    variant="outlined"
    :tabindex="tabindex"
    clearable
    @update:model-value="onChange"
    @focus="onFocus"
  />
</template>

<script>
import { mdiAngleAcute } from '@mdi/js'
import { InputHelpers } from '@/mixins/InputHelpers'

export default {
  name: 'InclineInput',
  mixins: [InputHelpers],
  props: {
    modelValue: {
      type: String,
      default: null
    },
    tabindex: {
      type: Number,
      default: null
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiAngleAcute
    }
  },

  data () {
    return {
      inclines: [
        { text: this.$t('models.inclineType.slab'), value: 'slab' },
        { text: this.$t('models.inclineType.vertical'), value: 'vertical' },
        { text: this.$t('models.inclineType.slight_overhang'), value: 'slight_overhang' },
        { text: this.$t('models.inclineType.overhang'), value: 'overhang' },
        { text: this.$t('models.inclineType.roof'), value: 'roof' }
      ],
      incline: this.modelValue
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.incline)
    },

    onFocus () {
      this.$refs.inclineInput.isMenuActive = true
    }
  }
}
</script>
