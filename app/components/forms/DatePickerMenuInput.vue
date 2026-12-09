<template>
  <v-menu
    v-model="dateMenu"
    :close-on-content-click="false"
    transition="scale-transition"
    :offset="-25"
    max-width="290px"
    min-width="auto"
  >
    <template #activator="{ props }">
      <v-text-field
        v-model="dateFormatted"
        variant="outlined"
        :label="label"
        :placeholder="$t('date.format_dd_mm_yyyy')"
        :prepend-inner-icon="icon"
        :density="dense ? 'compact' : undefined"
        :disabled="disabled"
        :hide-details="hideDetails"
        v-bind="props"
        @blur="formatAndEmit()"
      />
    </template>
    <!-- Vuetify 4 : le sélecteur manipule un objet Date, le composant garde une chaîne AAAA-MM-JJ -->
    <v-date-picker
      :model-value="toDate(date)"
      hide-header
      @update:model-value="date = toIsoDate($event); selectDate()"
    />
  </v-menu>
</template>

<script>
export default {
  name: 'DatePickerMenuInput',
  props: {
    modelValue: {
      type: String,
      default: null
    },
    label: {
      type: String,
      default: null
    },
    icon: {
      type: String,
      default: null
    },
    hideDetails: {
      type: Boolean,
      default: false
    },
    dense: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      dateFormatted: this.formatDate(this.modelValue),
      dateMenu: false,
      date: this.modelValue
    }
  },

  watch: {
    date (val) {
      this.dateFormatted = this.formatDate(this.date)
      this.dateMenu = false
    }
  },

  methods: {
    formatDate (date) {
      if (!date) { return null }

      const [year, month, day] = date.split('-')
      return `${day}/${month}/${year}`
    },

    parseDate (date) {
      if (!date) { return null }

      const [day, month, year] = date.split('/')
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
    },

    toDate (isoDate) {
      if (!isoDate) { return null }

      const [year, month, day] = isoDate.split('-').map(Number)
      return new Date(year, month - 1, day)
    },

    toIsoDate (date) {
      if (!date) { return null }

      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    },

    formatAndEmit () {
      this.date = this.parseDate(this.dateFormatted)
      this.selectDate()
    },

    selectDate () {
      this.$emit('update:modelValue', this.date)
    }
  }
}
</script>
