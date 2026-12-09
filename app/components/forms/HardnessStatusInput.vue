<template>
  <v-input>
    <fieldset class="full-width custom-fieldset border rounded mt-n1 pb-0 px-2">
      <legend class="v-label custom-fieldset-label">
        {{ $t(labelKey) }}
      </legend>
      <div class="d-flex align-center">
        <v-chip-group
          v-model="hardnessStatus"
          selected-class="text-primary"
          column
          @update:model-value="onChange"
        >
          <v-chip
            v-for="(item, itemIndex) in hardnessStatuses"
            :key="`item-index-${itemIndex}`"
            :value="item.value"
            variant="outlined"
          >
            {{ item.text }}
          </v-chip>
        </v-chip-group>
        <v-btn
          v-if="hardnessStatus !== null"
          class="ml-auto"
          size="small"
          icon
          variant="text"
          @click="clear"
        >
          <v-icon>
            {{ mdiClose }}
          </v-icon>
        </v-btn>
      </div>
    </fieldset>
  </v-input>
</template>

<script>
import { mdiScaleBalance, mdiClose } from '@mdi/js'
import { InputHelpers } from '@/mixins/InputHelpers'

export default {
  name: 'HardnessStatusInput',
  mixins: [InputHelpers],
  props: {
    modelValue: {
      type: String,
      default: null
    },
    labelKey: {
      type: String,
      default: 'components.input.hardnessStatus'
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiScaleBalance,
      mdiClose
    }
  },

  data () {
    return {
      hardnessStatuses: [
        { text: this.$t('models.hardnessStatusShort.easy_for_the_grade'), value: 'easy_for_the_grade' },
        { text: this.$t('models.hardnessStatusShort.this_grade_is_accurate'), value: 'this_grade_is_accurate' },
        { text: this.$t('models.hardnessStatusShort.sandbagged'), value: 'sandbagged' }
      ],
      hardnessStatus: this.modelValue
    }
  },

  methods: {
    clear () {
      this.hardnessStatus = null
      this.onChange()
    },

    onChange () {
      this.$emit('update:modelValue', this.hardnessStatus)
    },

    onFocus () {
      this.$refs.hardnessStatusInput.isMenuActive = true
    }
  }
}
</script>
