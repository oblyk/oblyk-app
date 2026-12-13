<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title class="d-flex align-center">
      <v-icon start size="md">
        {{ oblykArdoise }}
      </v-icon>
      {{ $t('components.gymAdmin.publications') }}
    </v-card-title>
    <v-card-text class="text-center align-center d-flex justify-space-around">
      <div>
        <p class="big-font-size font-weight-bold mb-n3">
          {{ figures.publications_count !== null ? figures.publications_count : '...' }}
        </p>
        <small>
          {{ $t('common.signboards') }}
        </small>
      </div>
      <div :class="figures.publication_drafts_count > 0 ? 'text-amber' : null">
        <p class="big-font-size font-weight-bold mb-n3">
          {{ figures.publication_drafts_count !== null ? figures.publication_drafts_count : '...' }}
        </p>
        <small>
          {{ $t('common.drafts') }}
        </small>
      </div>
    </v-card-text>
    <v-card-actions>
      <v-btn
        variant="tonal"
        color="indoor"
        class="ml-auto"
        :to="`${gym.app_path}/publications`"
      >
        <v-icon start>
          {{ oblykArdoise }}
        </v-icon>
        Mon ardoise
      </v-btn>
      <v-btn
        variant="tonal"
        color="indoor"
        :to="`${gym.app_path}/publications/new`"
      >
        <v-icon start>
          {{ mdiGreasePencil }}
        </v-icon>
        {{ $t('actions.write') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mdiNoteText, mdiGreasePencil } from '@mdi/js'
import { oblykArdoise } from '~/assets/oblyk-icons'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymAdminPublicationsFigures',
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiNoteText,
      mdiGreasePencil,
      oblykArdoise
    }
  },

  data () {
    return {
      figures: {},
      newCount: null
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/figures`, {
          figures: ['publications_count', 'publication_drafts_count']
        })
        .then((resp) => { this.figures = resp.data })
    }
  }
}
</script>
