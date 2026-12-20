<template>
  <v-dialog
    v-model="dialog"
    width="450"
  >
    <v-card>
      <v-card-title class="pl-2 d-flex">
        <div>
          <v-icon start color="primary">
            {{ mdiPrinter }}
          </v-icon>
          {{ $t('actions.print') }}
        </div>
        <v-btn
          class="ml-auto"
          icon
          variant="text"
          @click="dialog = false"
        >
          <v-icon>
            {{ mdiClose }}
          </v-icon>
        </v-btn>
      </v-card-title>
      <div class="pa-2">
        <p class="mb-4">{{ $t('components.gymLabelTemplate.groupLinesBy') }}</p>
        <v-radio-group v-model="groupBy">
          <v-radio value="anchor">
            <template #label>
              <i18n-t keypath="components.gymLabelTemplate.onePagePer" tag="span">
                <template #group>
                  <strong class="text-decoration-underline">{{ $t('components.gymLabelTemplate.anchor') }}</strong>
                </template>
              </i18n-t>
            </template>
          </v-radio>
          <v-radio value="sector">
            <template #label>
              <i18n-t keypath="components.gymLabelTemplate.onePagePer" tag="span">
                <template #group>
                  <strong class="text-decoration-underline">{{ $t('components.gymLabelTemplate.sector') }}</strong>
                </template>
              </i18n-t>
            </template>
          </v-radio>
          <v-radio
            :label="$t('components.gymLabelTemplate.maxLinesPerPage')"
            value="ungroup"
          />
        </v-radio-group>
        <div v-if="groupBy === 'ungroup'">
          <div class="d-flex">
            <v-text-field
              v-model="routesByPage"
              :label="$t('components.gymLabelTemplate.routesByPage')"
              rounded="te-0 be-0"
              clearable
              variant="outlined"
            />
            <v-select
              v-model="sortBy"
              variant="outlined"
              :label="$t('components.gymLabelTemplate.sortBy')"
              rounded="ts-0 bs-0"
              :items="sortItems"
              item-title="text"
              item-value="value"
            />
          </div>
          <v-text-field
            v-model="reference"
            :label="$t('components.gymLabelTemplate.printReference')"
            hide-details
            clearable
            variant="outlined"
          />
          <div
            v-if="referencesSuggestion.length > 1"
            class="mt-2"
          >
            {{ $t('components.gymLabelTemplate.suggestion') }}
            <v-chip
              v-for="(suggestion, suggestionIndex) in referencesSuggestion"
              :key="`suggestion-index-${suggestionIndex}`"
              class="mr-1"
              variant="outlined"
              @click="reference = suggestion"
            >
              {{ suggestion }}
            </v-chip>
          </div>
        </div>
        <p class="text-decoration-underline mt-3">
          {{ $t('components.gymLabelTemplate.chooseTemplate') }}
        </p>
        <v-list>
          <v-list-item
            v-for="(label, labelIndex) in gymLabelTemplates"
            :key="`label-index-${labelIndex}`"
            class="border rounded-pill pr-2 mb-2"
            @click="print(label)"
          >
            <v-list-item-title class="d-flex">
              <div class="pt-2">
                {{ label.name }}
              </div>
              <v-btn
                elevation="0"
                class="ml-auto rounded-pill"
                color="primary"
                :loading="loadingPdfId === label.id"
              >
                {{ $t('actions.use') }}
              </v-btn>
            </v-list-item-title>
          </v-list-item>
        </v-list>

        <!-- PDF page setup, asked when the template page format or direction is free -->
        <div
          v-if="pageSetupLabel"
          class="border rounded pa-2 mb-2"
        >
          <i18n-t
            keypath="components.gymLabelTemplate.pageFormatFor"
            tag="p"
            class="mb-2"
          >
            <template #name>
              <strong>{{ pageSetupLabel.name }}</strong>
            </template>
          </i18n-t>
          <div class="d-flex">
            <v-select
              v-model="pdfPageFormat"
              :items="GLP_PageFormats"
              :label="$t('components.gymLabelTemplate.format')"
              variant="outlined"
              density="compact"
              hide-details
              class="mr-1"
            />
            <v-select
              v-model="pdfPageDirection"
              :items="pageDirectionItems"
              item-title="text"
              item-value="value"
              :label="$t('components.gymLabelTemplate.orientation')"
              variant="outlined"
              density="compact"
              hide-details
            />
          </div>
          <div class="text-right mt-2">
            <v-btn
              elevation="0"
              class="rounded-pill"
              color="primary"
              :loading="loadingPdfId === pageSetupLabel.id"
              @click="print(pageSetupLabel, { page_format: pdfPageFormat, page_direction: pdfPageDirection })"
            >
              {{ $t('components.gymLabelTemplate.generatePdf') }}
            </v-btn>
          </div>
        </div>
        <div
          v-if="gymLabelTemplates.length === 0"
          class="text-center"
        >
          <div class="text-disabled mb-1">
            {{ $t('components.gymLabelTemplate.createTemplateToPrint') }}
          </div>
          <v-btn
            elevation="0"
            color="primary"
            :to="`${gym.app_paths.admin}/label-templates`"
          >
            {{ $t('components.gymLabelTemplate.createLabel') }}
          </v-btn>
        </div>
      </div>
      <v-card-title class="mt-4 px-2 d-flex">
        <div>
          <v-icon color="primary" start>
            {{ mdiDotsCircle }}
          </v-icon>
          {{ $t('components.gymLabelTemplate.communityTemplate') }}
        </div>
        <v-chip
          size="small"
          color="blue"
          class="ml-auto"
          variant="flat"
        >
          <v-icon size="small" start>
            {{ mdiFlask }}
          </v-icon>
          {{ $t('components.gymLabelTemplate.beta') }}
        </v-chip>
      </v-card-title>
      <v-card-text class="pa-2">
        <v-list-item class="border rounded-sm">
          <template #prepend>
            <v-avatar>
              <v-img src="/images/disc-chart.png" :alt="$t('components.gymLabelTemplate.diskPrinting')" />
            </v-avatar>
          </template>
            <v-list-item-title>{{ $t('components.gymLabelTemplate.diskPrinting') }}</v-list-item-title>
            <v-list-item-subtitle>{{ $t('components.gymLabelTemplate.diskDiameter') }}</v-list-item-subtitle>
          <template #append>
            <v-list-item-action>
              <v-btn
                :loading="loadingDisk"
                size="large"
                icon
                variant="text"
                @click="getCommunityDisk"
              >
                <v-icon>
                  {{ mdiDownload }}
                </v-icon>
              </v-btn>
            </v-list-item-action>
          </template>
        </v-list-item>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiPrinter, mdiClose, mdiFlask, mdiDotsCircle, mdiDownload } from '@mdi/js'
import { mapStores } from 'pinia'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { GymLabelPdfHelpers } from '~/mixins/GymLabelPdfHelpers'
import { useAppSnackbarPusherStore } from '~/stores/appSnackbarPusher'

export default {
  name: 'PrintLabelDialog',
  mixins: [GymLabelPdfHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    fastPrinting: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiPrinter,
      mdiClose,
      mdiFlask,
      mdiDotsCircle,
      mdiDownload
    }
  },

  data () {
    return {
      dialog: false,
      reference: null,
      referencesSuggestion: [],
      sectorId: null,
      routeIds: [],
      groupBy: 'sector',
      sortBy: 'grade.asc',
      loadingDisk: false,
      loadingPdfId: null,
      pageSetupLabel: null,
      pdfPageFormat: 'A4',
      pdfPageDirection: 'portrait',
      routesByPage: 7
    }
  },

  computed: {
    ...mapStores(useAppSnackbarPusherStore),

    gymLabelTemplates () {
      return this.gym.gym_label_templates
    },

    sortItems () {
      return [
        { text: this.$t('components.gymLabelTemplate.sorts.gradeAsc'), value: 'grade.asc' },
        { text: this.$t('components.gymLabelTemplate.sorts.gradeDesc'), value: 'grade.desc' },
        { text: this.$t('components.gymLabelTemplate.sorts.anchorAsc'), value: 'anchor.asc' },
        { text: this.$t('components.gymLabelTemplate.sorts.sectorAsc'), value: 'sector.asc' },
        { text: this.$t('components.gymLabelTemplate.sorts.openedAtDesc'), value: 'opened_at.desc' },
        { text: this.$t('components.gymLabelTemplate.sorts.openedAtAsc'), value: 'opened_at.asc' }
      ]
    },

    pageDirectionItems () {
      return this.GLP_PageDirections.map((direction) => {
        return { value: direction, text: this.$t(`models.gymLabelTemplate.page_direction_list.${direction}`) }
      })
    }
  },

  methods: {
    openDialog (labelOptions) {
      const previousGroupBy = localStorage.getItem('printGymLabelBy')
      const previousRouteByPage = localStorage.getItem('printGymLabelRoutesByPage')
      const previousSortBy = localStorage.getItem('printGymLabelSortBy')
      if (previousGroupBy) {
        this.groupBy = previousGroupBy
      }
      if (previousRouteByPage) {
        this.routesByPage = previousRouteByPage
      }
      if (previousSortBy) {
        this.sortBy = previousSortBy
      }
      if (labelOptions.sector) {
        this.reference = labelOptions.sector.name
        this.sectorId = labelOptions.sector.id
      }
      if (labelOptions.referencesSuggestion) {
        this.referencesSuggestion = labelOptions.referencesSuggestion
        this.reference = this.referencesSuggestion[0]
      }
      if (labelOptions.routeIds) {
        this.routeIds = labelOptions.routeIds
      }
      if (labelOptions.reference) {
        this.reference = labelOptions.reference
      }
      this.pageSetupLabel = null
      if (this.fastPrinting && this.gym.gym_label_templates.length === 1) {
        this.print(this.gym.gym_label_templates[0])
      } else {
        this.dialog = true
      }
    },

    printParams () {
      const params = {}
      if (this.sectorId) { params.sector_id = this.sectorId }
      params.reference = this.reference
      params.group_by = this.groupBy
      params.routes_by_page = this.routesByPage
      params.sort_by = this.sortBy.split('.')[0]
      params.sort_direction = this.sortBy.split('.')[1]
      localStorage.setItem('printGymLabelBy', this.groupBy)
      localStorage.setItem('printGymLabelRoutesByPage', this.routesByPage)
      localStorage.setItem('printGymLabelSortBy', this.sortBy)
      return params
    },

    print (label, pageSetup = {}) {
      if (this.loadingPdfId) { return }

      const params = { ...this.printParams(), ...pageSetup }
      if (this.routeIds.length > 0) { params.route_ids = this.routeIds }

      this.loadingPdfId = label.id
      this.GLP_openPdf(this.GLP_getPdf(this.gym.id, label.id, params))
        .then(() => {
          this.pageSetupLabel = null
          this.dialog = false
        })
        .catch((error) => {
          if (this.GLP_pageSetupRequired(error)) {
            // Template with a free page format or direction: asked in the dialog (opened if it was a fast printing)
            this.pageSetupLabel = label
            this.dialog = true
          } else {
            this.appSnackbarPusherStore.pushAppSnackbar({
              message: this.$t('components.gymLabelTemplate.pdfError'),
              color: 'error'
            })
          }
        })
        .finally(() => {
          this.loadingPdfId = null
        })
    },

    getCommunityDisk () {
      this.loadingDisk = true
      const params = this.routeIds.length > 0 ? { ids: this.routeIds } : { sector_id: this.sectorId }
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/gym_community_labels/disc_chart`, params)
        .then((resp) => {
          const filename = resp.headers['x-filename']
          const blob = new Blob([resp.data], { type: 'application/pdf' })
          const url = window.URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = filename
          link.click()
          window.URL.revokeObjectURL(url)
        })
        .finally(() => {
          this.loadingDisk = false
        })
    }
  }
}
</script>
