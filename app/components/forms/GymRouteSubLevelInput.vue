<template>
  <v-slider
    v-if="gymLevels && gymLevels[climbingType] && gymLevels[climbingType].sub_level_enabled"
    v-model="subLevel"
    :ticks="tickLabels()"
    show-ticks="always"
    step="1"
    track-size="2"
    thumb-size="12"
    track-color="rgba(150,150,150,0.4)"
    :color="color"
    min="0"
    class="mb-5"
    :hide-details="hideDetails"
    :max="gymLevels[climbingType].sub_level_max"
    @end="onChange()"
  >
    <!-- The slider renders its label in the prepend area, which hides prepend-icon -->
    <template #label>
      <v-icon :icon="mdiChiliMild" class="mr-2" />
      {{ $t('models.gymRoute.intensity') }}
    </template>
  </v-slider>
</template>

<script>
import { mdiChiliMild } from '@mdi/js'

export default {
  name: 'GymRouteSubLevelInput',
  props: {
    modelValue: {
      type: [Number, String],
      default: null
    },
    gymLevels: {
      type: Object,
      required: true
    },
    climbingType: {
      type: String,
      required: true
    },
    hideDetails: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiChiliMild
    }
  },

  data () {
    return {
      subLevel: this.modelValue,

      colors: {
        0: [],
        1: ['#a10026'],
        2: ['#8bbc22', '#a10026'],
        3: ['#8bbc22', '#f2b600', '#a10026'],
        4: ['#8bbc22', '#f2b600', '#fd2605', '#a10026'],
        5: ['#8bbc22', '#f2b600', '#f96a02', '#f11d10', '#a10026']
      }
    }
  },

  computed: {
    color () {
      return this.colors[this.gymLevels[this.climbingType].sub_level_max][this.subLevel - 1]
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.subLevel)
    },

    tickLabels () {
      const labels = {}
      for (let i = 0; i <= this.gymLevels[this.climbingType].sub_level_max; i++) {
        labels[i] = i === 0 ? 'Ø' : String(i)
      }
      return labels
    }
  }
}
</script>
