<template>
  <div>
    <v-sheet class="rounded pa-4 mt-2">
      <div class="d-flex align-center">
        <p class="font-weight-bold">
          <v-icon start class="vertical-align-top">
            {{ mdiFilter }}
          </v-icon>
          Filtrer mon analyse
        </p>
        <v-btn
          icon
          variant="text"
          class="ml-auto"
          @click="showFilter = !showFilter"
        >
          <v-icon>
            {{ showFilter ? mdiChevronDown : mdiChevronUp }}
          </v-icon>
        </v-btn>
      </div>
      <div
        v-if="showFilter"
        class="mt-4"
      >
        <v-row>
          <v-col cols="12" md="6">
            <genre-input
              v-model="filters.genre"
              clearable
              :with-undefined="false"
              hide-detail
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-select
              v-model="filters.category_id"
              variant="outlined"
              :items="contest.contest_categories"
              item-value="id"
              item-title="name"
              label="Catégorie"
              hide-details
              clearable
            />
          </v-col>
        </v-row>
        <v-row class="mt-1">
          <v-col cols="12" md="6">
            <v-checkbox
              v-model="filters.exclude_without_ascents"
              label="Exclure les participants sans ascensions"
              class="mt-1"
              color="indoor"
              hide-details
            />
          </v-col>
          <v-col cols="12" md="6" class="text-right">
            <v-btn
              variant="tonal"
              size="large"
              color="indoor"
              :loading="loadingStatistique"
              @click="getStatistics()"
            >
              Filtrer
            </v-btn>
          </v-col>
        </v-row>
      </div>
    </v-sheet>
    <div v-if="statistics">
      <contest-participants-statistics :statistics="statistics" />
      <contest-ascents-statistics
        :contest="contest"
        :statistics="statistics"
      />
    </div>
    <div
      v-else
      class="text-center mt-12"
    >
      <v-progress-circular indeterminate width="3" size="15" color="purple-darken-3" class="mr-2 vertical-align-super" />
      Chargement des statistiques ...
    </div>
  </div>
</template>

<script>
import { mdiFilter, mdiChevronDown, mdiChevronUp } from '@mdi/js'
import GenreInput from '~/components/forms/GenreInput'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ContestParticipantsStatistics from '~/components/contests/statistics/ContestParticipantsStatistics'
import ContestAscentsStatistics from '~/components/contests/statistics/ContestAscentsStatistics'

definePageMeta({ middleware: ['auth', 'gym-admin'] })

export default {
  components: { ContestAscentsStatistics, ContestParticipantsStatistics, GenreInput },

  props: {
    contest: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiFilter,
      mdiChevronDown,
      mdiChevronUp
    }
  },

  data () {
    return {
      showFilter: true,
      loadingStatistique: true,
      statistics: null,
      filters: {
        genre: null,
        category_id: null,
        exclude_without_ascents: false
      }
    }
  },

  mounted () {
    this.getStatistics()
  },

  methods: {
    getStatistics () {
      this.loadingStatistique = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/statistics`, {
          genre: this.filters.genre,
          category_id: this.filters.category_id,
          exclude_without_ascents: this.filters.exclude_without_ascents
        })
        .then((resp) => {
          this.statistics = resp.data
        })
        .finally(() => {
          this.loadingStatistique = false
        })
    }
  }
}
</script>
