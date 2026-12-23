<template>
  <div :class="inputStyle === 'button' ? 'd-inline-block' : ''">
    <div @click="openModal">
      <v-select
        v-if="inputStyle === 'Select'"
        ref="colorInput"
        v-model="selectedColors"
        variant="outlined"
        readonly
        :multiple="!onlySimpleColor"
        :items="colors"
        item-title="text"
        :label="label"
        :hide-details="hideDetails"
        chips
        :prepend-inner-icon="prependInnerIcon"
        @focus="openModal"
      >
        <template #chip="{ item, props }">
          <v-chip v-bind="props">
            <template
              v-if="item.value !== '#00000000'"
              #prepend
            >
              <v-icon
                start
                :style="`color: ${item.value}`"
              >
                {{ icon === 'Circle' ? mdiCircle : mdiBookmark }}
              </v-icon>
            </template>
            {{ item.text }}
          </v-chip>
        </template>
      </v-select>
      <v-btn
        v-if="inputStyle === 'button'"
        variant="text"
        min-width="37"
        class="px-0 text-center"
      >
        <div
          v-if="multiple"
          class="d-inline-block"
        >
          <v-icon
            v-for="(color, colorIndex) in selectedColors"
            :key="`color-index-${colorIndex}`"
            :color="color"
          >
            {{ mdiCircle }}
          </v-icon>
        </div>
        <div v-else>
          <v-icon :color="selectedColors">
            {{ mdiCircle }}
          </v-icon>
        </div>
      </v-btn>
    </div>
    <v-dialog
      v-model="colorModal"
      width="450"
      persistent
      :fullscreen="$vuetify.display.mobile"
    >
      <v-card class="d-flex flex-column">
        <v-card-title
          :class="$vuetify.display.mobile ? 'px-2' : 'px-4'"
        >
          {{ colorsLimit > 1 ? $t('components.input.colorMulti', { colorsLimit: colorsLimit }) : $t('components.input.colorSingle') }}
        </v-card-title>
        <v-card-text
          class="pb-0"
          :class="$vuetify.display.mobile ? 'px-1' : 'px-4'"
        >
          <v-sheet
            v-for="(color, colorIndex) in availableColors"
            :key="`color-index-${colorIndex}`"
            style="width: calc(25% - 5px)"
            class="d-inline-block text-center px-2 pt-2 ml-1 rounded-sm"
            :class="btnClass(color)"
            @click="addColor(color.value)"
          >
            <v-icon
              :color="color.value"
              size="large"
            >
              {{ mdiCircle }}
            </v-icon>
            <p class="text-truncate">
              <small :class="color.simple && !onlySimpleColor ? 'font-weight-bold' : ''">
                {{ color.text }}
              </small>
            </p>
          </v-sheet>
        </v-card-text>
        <v-card-actions
          class="mt-auto"
        >
          <v-btn
            variant="text"
            @click.prevent="closeModal"
          >
            {{ $t('actions.close') }}
          </v-btn>
          <v-spacer />
          <v-btn
            elevation="0"
            color="primary"
            @click.prevent="closeModal"
          >
            {{ $t('actions.ok') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { mdiCircle, mdiBookmark } from '@mdi/js'
import { HoldColorsHelpers } from '@/mixins/HoldColorsHelpers'

export default {
  name: 'ColorInput',
  mixins: [HoldColorsHelpers],
  props: {
    modelValue: {
      type: [Array, String],
      default: null
    },
    inputStyle: {
      type: String,
      default: 'Select'
    },
    icon: {
      type: String,
      default: 'Circle'
    },
    prependInnerIcon: {
      type: String,
      default: null
    },
    label: {
      type: String,
      default: null
    },
    required: {
      type: Boolean,
      default: false
    },
    multiple: {
      type: Boolean,
      default: false
    },
    openOnMounted: {
      type: Boolean,
      default: false
    },
    onlySimpleColor: {
      type: Boolean,
      default: false
    },
    colorsLimit: {
      type: Number,
      default: 1
    },
    disableAllColor: {
      type: Boolean,
      default: false
    },
    hideDetails: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiCircle,
      mdiBookmark
    }
  },

  data () {
    return {
      colorModal: false,
      openable: true,
      selectedColors: this.modelValue
    }
  },

  computed: {
    availableColors () {
      if (this.onlySimpleColor) {
        return this.simpleColors()
      } else {
        return this.colors
      }
    }
  },

  watch: {
    modelValue () {
      this.selectedColors = this.modelValue
    }
  },

  mounted () {
    if (this.openOnMounted) {
      this.colorModal = true
    }
  },

  methods: {
    addColor (color) {
      if (color === '#00000000' && this.disableAllColor) { return false }

      if (color === '#00000000') {
        this.selectedColors = [color]
        this.$emit('update:modelValue', this.selectedColors)
        this.colorModal = false
      } else if (this.multiple) {
        if (this.selectedColors.includes('#00000000')) {
          this.selectedColors.splice(this.selectedColors.indexOf('#00000000'), 1)
        }
        if (this.selectedColors.includes(color)) {
          const colorIndex = this.selectedColors.indexOf(color)
          this.selectedColors.splice(colorIndex, 1)
        } else if (this.selectedColors.length === this.colorsLimit) {
          this.selectedColors.shift()
          this.selectedColors.push(color)
        } else {
          this.selectedColors.push(color)
        }
      } else {
        this.selectedColors = color
        this.$emit('update:modelValue', this.selectedColors)
        this.colorModal = false
      }
    },

    btnClass (color) {
      const hoverable = this.disableAllColor && color.value === '#00000000' ? '' : 'activable-v-sheet'
      return this.selectedColors && this.selectedColors.includes(color.value) ? `${hoverable} --active` : `${hoverable} --inactive`
    },

    openModal () {
      if (!this.openable) {
        return false
      }
      this.colorModal = true
    },

    closeModal () {
      this.openable = false
      setTimeout(() => { this.openable = true }, 200)
      this.colorModal = false
      this.$refs.colorInput.focus()
    }
  }
}
</script>
