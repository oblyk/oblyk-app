<template>
  <v-select
    v-if="levels.levels"
    v-model="levelIndex"
    :items="levelItems"
    item-title="text"
    item-value="value"
    :label="$t('common.level')"
    variant="outlined"
    required
    :prepend-inner-icon="icon"
    :menu-props="{ maxHeight: 500 }"
    @update:model-value="onChange()"
  >
    <template #item="{ item, props }">
      <v-list-item v-bind="props">
        <template #title>
          <div v-if="typeof item !== 'object'" v-text="item" />
          <template v-else>
            <v-icon
              :color="levels.levels[item.value].color"
              start
            >
              {{ mdiCircle }}
            </v-icon>
            {{ item.text }}
          </template>
        </template>
      </v-list-item>
    </template>
  </v-select>
</template>

<script>
import { mdiCircle } from '@mdi/js'
import { HoldColorsHelpers } from '~/mixins/HoldColorsHelpers'

export default {
  name: 'GymRouteLevelInput',
  mixins: [HoldColorsHelpers],
  props: {
    modelValue: {
      type: [Number, String],
      default: null
    },
    levels: {
      type: Object,
      default: null
    },
    changeCallback: {
      type: Function,
      required: true
    },
    icon: {
      type: String,
      default: null
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiCircle
    }
  },

  data () {
    return {
      levelIndex: this.modelValue
    }
  },

  computed: {
    levelItems () {
      const levels = []
      for (const level of this.levels.levels) {
        levels.push({ value: level.order, text: this.hexColorToName(level.color) })
      }
      return levels
    }
  },

  methods: {
    onChange () {
      this.changeCallback(this.levels.levels[this.levelIndex])
      this.$emit('update:modelValue', this.levelIndex)
    }
  }
}
</script>
