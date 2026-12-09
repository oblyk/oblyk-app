<template>
  <v-dialog
    v-model="modal"
    persistent
    width="auto"
  >
    <template #activator="{ props }">
      <v-text-field
        v-model="dateFormatted"
        :label="$t('components.input.dateOfBirth')"
        readonly
        variant="outlined"
        :hide-details="hideDetails"
        :class="required ? 'required-field' : ''"
        v-bind="props"
        @blur="date = parseDate(dateFormatted)"
      />
    </template>
    <!-- Vuetify 4 : le sélecteur manipule un objet Date, le composant garde une chaîne AAAA-MM-JJ ; ouverture sur le
    choix de l'année, le clic sur un jour enregistre et ferme (comme en Vuetify 2) -->
    <v-date-picker
      v-model:view-mode="viewMode"
      :model-value="toDate(date)"
      :max="new Date().toISOString().substr(0, 10)"
      min="1920-01-01"
      @update:model-value="selectDate"
    >
      <template #actions>
        <v-spacer />
        <v-btn
          variant="text"
          color="primary"
          @click="modal = false"
        >
          {{ $t('actions.cancel' ) }}
        </v-btn>
      </template>
    </v-date-picker>
  </v-dialog>
</template>

<script>
export default {
  name: 'DateOfBirthInput',
  props: {
    modelValue: {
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
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      dateFormatted: this.formatDate(this.modelValue),
      modal: false,
      viewMode: 'year',
      date: this.modelValue
    }
  },

  watch: {
    modal (val) {
      if (val) { this.viewMode = 'year' }
    },

    date (val) {
      this.dateFormatted = this.formatDate(this.date)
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

    // Vuetify 2 : le clic sur un jour envoyait la date et fermait la fenêtre (le bouton « OK » appelait
    // $refs.dialog, inexistant : il est retiré)
    selectDate (date) {
      this.date = this.toIsoDate(date)
      this.$emit('update:modelValue', this.date)
      this.modal = false
    }
  }
}
</script>
