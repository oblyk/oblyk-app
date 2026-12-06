<template>
  <v-select
    ref="startInput"
    v-model="start"
    v-disabled-icon-focus
    :items="starts"
    item-text="text"
    item-value="value"
    :prepend-inner-icon="mdiArrowExpandUp"
    :label="$t('components.input.startType')"
    outlined
    :tabindex="tabindex"
    clearable
    @change="onChange"
    @focus="onFocus"
  />
</template>

<script>
import { mdiArrowExpandUp } from '@mdi/js'
import { InputHelpers } from '@/mixins/InputHelpers'

export default {
  name: 'StartInput',
  mixins: [InputHelpers],
  model: { prop: 'modelValue', event: 'update:modelValue' },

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

  data () {
    return {
      mdiArrowExpandUp,
      starts: [
        { text: this.$t('models.startType.sit'), value: 'sit' },
        { text: this.$t('models.startType.down'), value: 'down' },
        { text: this.$t('models.startType.stand'), value: 'stand' },
        { text: this.$t('models.startType.jump'), value: 'jump' },
        { text: this.$t('models.startType.run_and_jump'), value: 'run_and_jump' }
      ],
      start: this.modelValue
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.start)
    },

    onFocus () {
      this.$refs.startInput.isMenuActive = true
    }
  }
}
</script>
