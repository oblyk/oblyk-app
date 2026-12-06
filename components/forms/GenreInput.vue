<template>
  <v-select
    ref="genreInput"
    v-model="genre"
    :items="genres"
    item-text="text"
    item-value="value"
    :class="required ? 'required-field' : ''"
    :label="`${$t('components.input.genre')} ${required ? '' : '(optionnel)'}`"
    outlined
    :clearable="clearable"
    :hide-details="hideDetail"
    @change="onChange"
  />
</template>

<script>
export default {
  name: 'GenreInput',
  model: { prop: 'modelValue', event: 'update:modelValue' },

  props: {
    modelValue: {
      type: String,
      default: null
    },
    required: {
      type: Boolean,
      default: false
    },
    withUndefined: {
      type: Boolean,
      default: true
    },
    withUnisex: {
      type: Boolean,
      default: false
    },
    hideDetail: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      genre: this.modelValue
    }
  },

  computed: {
    genres () {
      const genres = []
      if (this.withUndefined) {
        genres.push({ text: this.$t('models.genres.undefined'), value: null })
      }
      if (this.withUnisex) {
        genres.push({ text: this.$t('models.genres.unisex'), value: 'unisex' })
      }
      genres.push({ text: this.$t('models.genres.male'), value: 'male' })
      genres.push({ text: this.$t('models.genres.female'), value: 'female' })
      return genres
    }
  },

  methods: {
    onChange () {
      this.$emit('update:modelValue', this.genre)
    },

    onFocus () {
      this.$refs.genreInput.isMenuActive = true
    }
  }
}
</script>
