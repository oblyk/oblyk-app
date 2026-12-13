<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title class="d-flex align-center">
      <v-icon start size="md">
        {{ mdiBolt }}
      </v-icon>
      {{ $t('components.gymAdmin.openers') }}
    </v-card-title>
    <v-card-text class="text-center pt-5 pb-7">
      <strong class="big-font-size">
        {{ figures.gym_openers_count !== null ? figures.gym_openers_count : '...' }}
      </strong>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        variant="outlined"
        :to="`${gym.app_paths.admin}/openers`"
      >
        {{ $t('components.gymAdmin.openers') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mdiBolt } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymAdminOpenersFigures',
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiBolt
    }
  },

  data () {
    return {
      figures: {}
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/figures`, {
          figures: ['gym_openers_count']
        })
        .then((resp) => { this.figures = resp.data })
    }
  }
}
</script>
