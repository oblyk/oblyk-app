<template>
  <v-dialog
    v-model="modal"
    persistent
    width="auto"
  >
    <template #activator="{ props }">
      <v-text-field
        v-model="dateFormatted"
        variant="outlined"
        :label="label"
        readonly
        :density="dense ? 'compact' : undefined"
        :class="required ? 'required-field' : ''"
        :clearable="!required"
        :hide-details="hideDetails"
        :prepend-inner-icon="icon"
        :placeholder="$t('date.format_dd_mm_yyyy')"
        v-bind="props"
        @blur="date = parseDate(dateFormatted)"
      />
    </template>
    <!-- Vuetify 4 : le sélecteur manipule un objet Date, le composant garde une chaîne AAAA-MM-JJ -->
    <v-date-picker
      :model-value="toDate(date)"
      :first-day-of-week="$i18n.locale === 'en' ? 0 : 1"
      @update:model-value="date = toIsoDate($event)"
    >
      <template #actions>
        <v-spacer />
        <v-btn
          variant="text"
          color="primary"
          @click="cancel"
        >
          {{ $t('actions.cancel' ) }}
        </v-btn>
        <v-btn
          variant="text"
          color="primary"
          @click="save"
        >
          {{ $t('actions.ok' ) }}
        </v-btn>
      </template>
    </v-date-picker>
  </v-dialog>
</template>

<script>
export default {
  name: 'DatePickerInput',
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
    required: {
      type: Boolean,
      default: false
    },
    dense: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      dateFormatted: this.formatDate(this.modelValue),
      modal: false,
      date: this.modelValue
    }
  },

  watch: {
    date (val) {
      this.dateFormatted = this.formatDate(this.date)
    },
    modelValue () {
      this.date = this.modelValue
      this.dateFormatted = this.formatDate(this.modelValue)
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

    // Vuetify 2 envoyait la date au parent dès le clic sur un jour (avant « OK ») et « Annuler » ne l'annulait pas
    // côté parent : la date n'est maintenant envoyée qu'à la validation, « Annuler » restaure la valeur précédente
    save () {
      this.$emit('update:modelValue', this.date)
      this.modal = false
    },

    cancel () {
      this.date = this.modelValue
      this.modal = false
    }
  }
}
</script>
