<template>
  <v-sheet class="rounded pa-4">
    <h4 class="mb-3">
      <v-icon start>
        {{ mdiFilter }}
      </v-icon>
      {{ $t('components.gymStatistic.filterTitle') }}
    </h4>
    <v-row>
      <v-col cols="12" md="4" lg="3">
        <date-picker-input
          v-model="filters.date"
          :label="$t('components.gymStatistic.filterDate')"
          :hide-details="true"
        />
      </v-col>
      <v-col cols="12" md="4" lg="3">
        <v-select
          v-model="filters.spaceIds"
          :items="gym.gym_spaces"
          item-title="name"
          item-value="id"
          multiple
          variant="outlined"
          hide-details
          :label="$t('components.gymStatistic.filterSpace')"
        />
      </v-col>
      <v-col cols="12" md="4" lg="4">
        <v-select
          v-model="filters.openerIds"
          :items="openers"
          item-title="name"
          item-value="id"
          multiple
          variant="outlined"
          hide-details
          :loading="loadingOpeners"
          :label="$t('components.gymStatistic.filterOpener')"
        />
      </v-col>
      <v-col
        cols="12"
        md="12"
        lg="2"
        class="text-right"
      >
        <v-btn
          class="mt-1"
          variant="outlined"
          :block="$vuetify.display.lg"
          size="large"
          color="primary"
          @click="submit"
        >
          {{ $t('actions.filter') }}
        </v-btn>
      </v-col>
    </v-row>
  </v-sheet>
</template>

<script>
import { mdiFilter } from '@mdi/js'
import DatePickerInput from '~/components/forms/DatePickerInput.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { DateHelpers } from '~/mixins/DateHelpers'

export default {
  name: 'GymStatisticFilters',
  components: { DatePickerInput },
  mixins: [DateHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    emitFilters: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiFilter
    }
  },

  data () {
    return {
      openers: [],
      loadingOpeners: true,
      filters: {
        date: this.ISODateToday(),
        spaceIds: [],
        openerIds: []
      }
    }
  },

  mounted () {
    this.getOpeners()
  },

  methods: {
    getOpeners () {
      this.loadingOpeners = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/gym_openers`, { activate: null })
        .then((resp) => {
          this.openers = resp.data
        })
        .finally(() => {
          this.loadingOpeners = false
        })
    },

    submit () {
      this.emitFilters(this.filters)
    }
  }
}
</script>
