<template>
  <div class="mt-2">
    <div
      id="results-contest-header"
      class="d-flex mt-3"
    >
      <div class="pt-1">
        Classement :
        <v-btn-toggle
          v-if="contest.team_contest"
          v-model="byTeam"
        >
          <v-btn
            :value="false"
            size="small"
          >
            Individuel
          </v-btn>
          <v-btn
            :value="true"
            size="small"
          >
            Par Équipe
          </v-btn>
        </v-btn-toggle>
        <v-checkbox
          v-if="!byTeam || !contest.team_contest"
          v-model="unisex"
          label="Classement mixte"
          hide-details
          class="d-inline-block mt-0 vertical-align-middle pt-0"
        />
      </div>

      <v-btn
        class="ml-auto"
        variant="outlined"
        :loading="loadingExport"
        @click="exportResult"
      >
        <v-icon start>
          {{ mdiExport }}
        </v-icon>
        {{ $t('actions.export') }}
      </v-btn>
      <v-btn
        variant="outlined"
        :to="`/contests/${contest.gym_id}/${contest.id}/print-results`"
        target="_blank"
      >
        <v-icon start>
          {{ mdiPrinterOutline }}
        </v-icon>
        Imprimer
      </v-btn>
      <v-btn
        variant="outlined"
        @click="showSubscribeCheckbox = !showSubscribeCheckbox"
      >
        <v-icon start>
          {{ mdiCheckboxMultipleOutline }}
        </v-icon>
        Gérer les passages d'étape
      </v-btn>
    </div>
    <v-alert
      v-if="showSubscribeCheckbox"
      type="info"
      class="mt-3"
      variant="tonal"
    >
      Cochez les participants que vous voulez inscrire à la prochaine étape du contest <cite>(exemple : des qualifications aux finales)</cite>
    </v-alert>
    <v-alert
      v-if="showSelfReportingAlert"
      type="info"
      class="mt-3"
      variant="tonal"
    >
      Cliquez sur le participant que vous voulez juger pour renseigner ses pérformances.
    </v-alert>
    <contest-result-table
      :contest="contest"
      :show-subscribe-checkbox="showSubscribeCheckbox"
      :admin="true"
      :by-team="byTeam"
      :unisex="unisex"
      class="mt-2"
    />
  </div>
</template>

<script>
import { mdiPrinterOutline, mdiCheckboxMultipleOutline, mdiExport } from '@mdi/js'
import ContestResultTable from '~/components/contests/ContestResultTable'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ middleware: ['auth', 'gym-admin'] })

export default {
  components: { ContestResultTable },

  props: {
    contest: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPrinterOutline,
      mdiCheckboxMultipleOutline,
      mdiExport
    }
  },

  data () {
    return {
      showSubscribeCheckbox: false,
      showSelfReportingAlert: false,
      loadingExport: false,
      byTeam: this.contest.team_contest,
      unisex: this.contest.team_contest
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    const subscribeMode = urlParams.get('subscribe_mode')
    const reportingAlert = urlParams.get('show_self_reporting_alert')
    if (subscribeMode === 'true') {
      this.showSubscribeCheckbox = true
      this.goToTop()
    }
    if (reportingAlert === 'true') {
      this.showSelfReportingAlert = true
      this.goToTop()
    }
  },

  methods: {
    goToTop () {
      document.querySelector('#contest-tabs').scrollIntoView(
        { behavior: 'smooth', block: 'start' }
      )
    },

    exportResult () {
      this.loadingExport = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/export_results`, {
          by_team: false
        }, { responseType: 'blob' })
        .then((resp) => {
          const url = window.URL.createObjectURL(new Blob([resp.data]))
          const link = document.createElement('a')
          link.href = url
          link.setAttribute('download', `export-results-${this.contest.slug_name}.csv`)
          document.body.appendChild(link)
          link.click()
        })
        .finally(() => {
          this.loadingExport = false
        })
    }
  }
}
</script>
