<template>
  <v-select
    v-model="fontFamily"
    :items="gymLabelFonts"
    variant="outlined"
    :density="dense ? 'compact' : undefined"
    :prepend-icon="prependIcon"
    :label="label || $t('components.input.fontFamily')"
    item-title="text"
    item-value="value"
    :disabled="loadingGymLabelFont"
    :loading="loadingGymLabelFont"
    @update:model-value="onChange"
  >
    <template #item="{ item, props }">
      <v-list-item v-bind="props">
        <template #title>
          <div
            :style="$vuetify.theme.current.dark ? 'fill: white' : 'fill: black'"
            class="gym-label-font-preview"
            v-html="item.svg"
          />
        </template>
      </v-list-item>
    </template>
  </v-select>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymLabelFontInput',
  props: {
    modelValue: {
      type: String,
      default: null
    },
    dense: {
      type: Boolean,
      default: false
    },
    prependIcon: {
      type: String,
      default: null
    },
    label: {
      type: String,
      default: null
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      fontFamily: this.modelValue,
      loadingGymLabelFont: true,
      gymLabelFonts: []
    }
  },

  watch: {
    modelValue () {
      this.fontFamily = this.modelValue
    }
  },

  mounted () {
    this.getGymLabelFont()
  },

  methods: {
    getGymLabelFont () {
      this.loadingGymLabelFont = true
      new OblykApi(this.$axios, this.$auth)
        .get('/gym_label_fonts')
        .then((resp) => {
          this.gymLabelFonts = []
          for (const font in resp.data) {
            this.gymLabelFonts.push({
              value: font,
              text: resp.data[font].name,
              svg: resp.data[font].svg_preview
            })
          }
        })
        .finally(() => {
          this.loadingGymLabelFont = false
        })
    },

    onChange () {
      this.$emit('update:modelValue', this.fontFamily)
    }
  }
}
</script>

<style lang="scss">
/* The menu is teleported out of the component and the SVG comes from v-html: a scoped style would not reach it */
.gym-label-font-preview {
  height: 16px;
  svg {
    display: block;
    height: 100%;
    width: auto;
  }
}
</style>
