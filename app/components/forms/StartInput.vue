<template>
  <v-select
    ref="startInput"
    v-model="start"
    v-disabled-icon-focus
    :items="starts"
    item-title="text"
    item-value="value"
    :prepend-inner-icon="mdiArrowExpandUp"
    :label="$t('components.input.startType')"
    variant="outlined"
    :tabindex="tabindex"
    clearable
    @update:model-value="onChange"
    @focus="onFocus"
  />
</template>

<script>
import { mdiArrowExpandUp } from '@mdi/js'
import { InputHelpers } from '@/mixins/InputHelpers'

export default {
  name: 'StartInput',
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
      mdiArrowExpandUp
    }
  },

  data () {
    return {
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
