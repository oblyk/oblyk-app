<template>
  <div>
    <page-header
      :title="data.title || ''"
      fluid-container
    >
      <template #title>
        <h1 class="text-headline-small font-weight-black text-no-wrap">
          <span
            class="hover-border py-1 rounded-sm"
            @click="editTitle = !editTitle"
          >
            {{ data.title }}
          </span>
        </h1>
      </template>
    </page-header>
    <v-container
      class="opening-sheet-container"
      fluid
    >
      <spinner v-if="!gym" />
      <div v-else>
        <div v-if="!loadingSheet">
          <v-sheet class="rounded pa-4 mb-2">
            <v-text-field
              v-if="editTitle"
              v-model="data.title"
              variant="outlined"
              :loading="updatingMainInfo"
              @blur="updateMain"
            />
            <p class="text-decoration-underline mb-1">
              Note :
            </p>
            <div
              v-if="!editDescription"
              @click="editDescription = !editDescription"
            >
              <span
                v-if="data.description"
                class="hover-border py-1 rounded-sm"
              >
                {{ data.description }}
              </span>
              <cite
                v-else
                class="text-disabled hover-border py-1 rounded-sm"
              >
                {{ $t('actions.addNote') }}
              </cite>
            </div>
            <v-textarea
              v-else
              v-model="data.description"
              :loading="updatingMainInfo"
              variant="outlined"
              @blur="updateMain"
            />
            <p class="text-disabled mt-2">
              {{ $t('common.createdOn', { date: humanizeDate(sheet.history.created_at) }) }}
            </p>
            <p
              v-if="sheet.archived_at"
              class="text-disabled mt-0"
            >
              {{ $t('common.archivedOn', { date: humanizeDate(sheet.archived_at) }) }}
            </p>
            <div class="text-right">
              <v-menu>
                <template #activator="{ props }">
                  <v-btn
                    variant="outlined"
                    min-width="30"
                    v-bind="props"
                  >
                    <v-icon>
                      {{ mdiDotsVertical }}
                    </v-icon>
                  </v-btn>
                </template>
                <v-list>
                  <v-list-item @click="archiveSheet()">
                    <template #prepend>
                      <v-icon>{{ mdiArchive }}</v-icon>
                    </template>
                    <v-list-item-title class="text-red">
                      {{ sheet.archived_at ? $t('actions.unArchive') : $t('actions.archive') }}
                    </v-list-item-title>
                  </v-list-item>
                  <v-list-item @click="deleteSheet()">
                    <template #prepend>
                      <v-icon>{{ mdiTrashCan }}</v-icon>
                    </template>
                    <v-list-item-title class="text-red">
                      {{ $t('actions.delete') }}
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
              <v-btn
                elevation="0"
                variant="outlined"
                :to="`${sheet.app_admin_path}/print`"
                target="_blank"
              >
                <v-icon start>
                  {{ mdiPrinter }}
                </v-icon>
                {{ $t('actions.print') }}
              </v-btn>
            </div>
          </v-sheet>

          <!-- Color picker -->
          <div style="position: sticky; top: 60px; z-index: 1">
            <v-sheet class="rounded mb-2 py-1">
              <v-icon
                start
                class="ml-4 mt-1"
              >
                {{ mdiFormatColorFill }}
              </v-icon>
              <v-btn
                v-for="(color, colorIndex) in colors"
                :key="`color-index-${colorIndex}`"
                icon
                density="comfortable"
                :title="color.text"
                :variant="color.simple ? 'outlined' : 'text'"
                @click="colourCell(color.value)"
              >
                <v-icon
                  :color="color.value === '#00000000' ? null : color.value"
                >
                  {{ color.value === '#00000000' ? mdiCircleOffOutline : mdiCircle }}
                </v-icon>
              </v-btn>
            </v-sheet>

            <v-sheet class="rounded mb-2 py-1 px-2">
              {{ $t('components.openingSheet.style') }} :
              <v-btn
                v-for="(style, styleIndex) in MD_ClimbingStyles"
                :key="`style-index-${styleIndex}`"
                :title="$t(`models.climbingStyle.${style.value}`)"
                icon
                density="comfortable"
                variant="text"
                @click="stylingCell(style.value)"
              >
                <v-icon>
                  {{ style.icon }}
                </v-icon>
              </v-btn>
            </v-sheet>
          </div>

          <!-- Routes table -->
          <v-table
            density="comfortable"
            class="mb-10"
          >
            <template #default>
              <thead>
                <tr>
                  <th
                    v-for="(topHeader, topHeaderIndex) of headers.top"
                    :key="`top-header-index-${topHeaderIndex}`"
                    :colspan="topHeader.colspan"
                    class="text-center border-left border-bottom"
                    :style="topHeader.borderLeft ? 'border-left-width: 3px' : null"
                  >
                    {{ topHeader.label }}
                  </th>
                </tr>
                <tr>
                  <th
                    v-for="(bottomHeader, bottomHeaderIndex) of headers.bottom"
                    :key="`bottom-header-index-${bottomHeaderIndex}`"
                    :colspan="bottomHeader.colspan"
                    class="text-center border-left pa-1"
                    :style="bottomHeader.borderLeft ? 'border-left-width: 3px; border-bottom-width: 3px' : 'border-bottom-width: 3px'"
                  >
                    <div class="sheet-opening-header">
                      <span>
                        {{ bottomHeader.label }}
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(row, rowIndex) in rows"
                  :key="`row-index-${rowIndex}`"
                >
                  <td
                    v-for="(cell, cellIndex) in row"
                    :key="`cell-index-${cellIndex}`"
                    class="text-center border-left pa-0 text-no-wrap font-weight-bold"
                    :style="cellStyle(sheet.row_json[rowIndex].routes[cellIndex - 1] ? sheet.row_json[rowIndex].routes[cellIndex - 1].hold_color : null, cell)"
                  >
                    <span
                      v-if="!cell.editable"
                      :style="cell.style"
                    >
                      {{ cell.label }}
                    </span>
                    <div
                      v-if="cell.editable"
                      class="d-flex"
                    >
                      <v-text-field
                        :id="refBuild(rowIndex, cellIndex)"
                        v-model="sheet.row_json[rowIndex].routes[cellIndex - 1].grade"
                        :data-row-index="rowIndex"
                        :data-cell-index="cellIndex"
                        hide-details
                        variant="underlined"
                        density="compact"
                        :theme="darkFieldColor(sheet.row_json[rowIndex].routes[cellIndex - 1] ? sheet.row_json[rowIndex].routes[cellIndex - 1].hold_color : null) ? 'dark' : undefined"
                        class="opening-sheet-edit-grade py-0 px-1 ma-0"
                        @keydown="changeFocus"
                        @blur="pushCellToUpdate({ rowIndex, cellIndex: cellIndex - 1})"
                        @click="cellFocus(rowIndex, cellIndex)"
                      />
                      <div class="d-flex flex-column justify-center">
                        <v-icon
                          v-for="(style, styleIndex) in sheet.row_json[rowIndex].routes[cellIndex - 1].climbing_styles"
                          :key="`style-index-${styleIndex}`"
                          :size="sheet.row_json[rowIndex].routes[cellIndex - 1].climbing_styles.length > 1 ? 'small' : undefined"
                          :theme="darkFieldColor(sheet.row_json[rowIndex].routes[cellIndex - 1] ? sheet.row_json[rowIndex].routes[cellIndex - 1].hold_color : null) ? 'dark' : undefined"
                        >
                          {{ MC_ClimbingStylesByStyle[style].icon }}
                        </v-icon>
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </template>
          </v-table>
          <div style="position: fixed; bottom: 5px; right: 5px">
            <v-btn
              color="indoor"
              variant="flat"
              :loading="updatingRoutesInfo"
              :disabled="cellsToUpdate === null"
              @click="updateCells()"
            >
              {{ $t('actions.save') }}
            </v-btn>
          </div>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script>
import {
  mdiCircle,
  mdiCircleOffOutline,
  mdiFormatColorFill,
  mdiPrinter,
  mdiDotsVertical,
  mdiTrashCan,
  mdiArchive
} from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { HoldColorsHelpers } from '~/mixins/HoldColorsHelpers'
import { DateHelpers } from '~/mixins/DateHelpers'
import { ClimbingStylesMixin } from '~/mixins/ClimbingStylesMixin'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, Spinner },
  mixins: [GymFetchConcern, HoldColorsHelpers, DateHelpers, ClimbingStylesMixin],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiCircle,
      mdiCircleOffOutline,
      mdiFormatColorFill,
      mdiPrinter,
      mdiDotsVertical,
      mdiTrashCan,
      mdiArchive
    }
  },

  data () {
    return {
      loadingSheet: true,
      sheet: null,
      editTitle: false,
      editDescription: false,
      updatingMainInfo: false,
      updatingRoutesInfo: false,
      cellsToUpdate: null,
      cellFocusIndex: null,
      rowFocusIndex: null,

      data: {
        gym_id: this.$route.params.gymId,
        id: this.$route.params.gymOpeningSheetId,
        title: null,
        description: null
      }
    }
  },

  head () {
    return {
      title: this.sheet?.title
    }
  },

  computed: {
    headers () {
      const headers = {
        top: [{ label: '', colspan: 1 }],
        bottom: [{ label: this.$t('components.gymSector.name'), colspan: 1, borderLeft: false }]
      }
      for (let i = 0; i < this.sheet.number_of_columns; i++) {
        headers.top.push({ label: `Voie ${i + 1}`, colspan: 3, borderLeft: true })
      }
      for (let i = 0; i < this.sheet.number_of_columns; i++) {
        headers.bottom.push({ label: this.$t('components.openingSheet.open'), colspan: 1, borderLeft: true })
        headers.bottom.push({ label: this.$t('components.openingSheet.toOpen'), colspan: 1, borderLeft: false })
        headers.bottom.push({ label: this.$t('components.openingSheet.opened'), colspan: 1, borderLeft: false })
      }
      return headers
    },

    rows () {
      const rows = []
      for (const scheduleRoute of this.sheet.row_json) {
        const cells = []
        cells.push({
          label: scheduleRoute.sector.name,
          style: null
        })
        for (const route of scheduleRoute.routes) {
          const styles = []
          if (route.hold_color) {
            styles.push(`background-color: ${route.hold_color}`)
            styles.push(`color: ${route.text_hold_color}`)
          }
          cells.push({
            label: route.grade,
            style: styles.join(';'),
            climbing_styles: route.climbing_styles,
            type: route.type,
            editable: route.type === 'to_open'
          })
        }
        rows.push(cells)
      }
      return rows
    }
  },

  mounted () {
    this.getSheet()
  },

  methods: {
    deleteSheet () {
      if (confirm('Êtes-vous sûr de vouloir supprimer cette fiche ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${this.sheet.id}`)
          .then(() => {
            this.$backStack.leaveDeleted(`${this.gym.app_paths.admin}/opening-sheets`, 'gymOpeningSheetId')
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'gymOpeningSheet')
            this.loadingAction = false
          })
      }
    },

    archiveSheet () {
      if (this.sheet.archived_at && confirm('Êtes-vous sûr de vouloir dés-archiver cette fiche ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${this.sheet.id}/unarchived`)
          .finally(() => {
            this.$router.push(`${this.gym.app_paths.admin}/opening-sheets`)
          })
      } else if (confirm('Êtes-vous sûr de vouloir archiver cette fiche ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${this.sheet.id}/archived`)
          .finally(() => {
            this.$router.push(`${this.gym.app_paths.admin}/opening-sheets`)
          })
      }
    },

    getSheet () {
      this.loadingSheet = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${this.$route.params.gymOpeningSheetId}`)
        .then((resp) => {
          this.sheet = resp.data
          this.data.title = this.sheet.title
          this.data.description = this.sheet.description
        })
        .finally(() => {
          this.loadingSheet = false
        })
    },

    updateMain () {
      this.updatingMainInfo = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.data.gym_id}/gym_opening_sheets/${this.data.id}`, {
          gym_opening_sheet: this.data
        })
        .finally(() => {
          this.editTitle = false
          this.editDescription = false
          this.updatingMainInfo = false
        })
    },

    pushCellToUpdate (cell) {
      if (this.cellsToUpdate === null) {
        this.cellsToUpdate = {}
      }
      this.cellsToUpdate[`${cell.rowIndex}-${cell.cellIndex}`] = {
        rowIndex: cell.rowIndex,
        cellIndex: cell.cellIndex,
        grade: this.sheet.row_json[cell.rowIndex].routes[cell.cellIndex].grade,
        hold_color: this.sheet.row_json[cell.rowIndex].routes[cell.cellIndex].hold_color,
        climbing_styles: this.sheet.row_json[cell.rowIndex].routes[cell.cellIndex].climbing_styles
      }
    },

    updateCells () {
      this.updatingRoutesInfo = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.$route.params.gymId}/gym_opening_sheets/${this.$route.params.gymOpeningSheetId}/update_cells`, {
          gym_opening_sheet: {
            gym_id: this.$route.params.gymId,
            id: this.$route.params.gymOpeningSheetId,
            cells: Object.values(this.cellsToUpdate)
          }
        })
        .then(() => {
          this.cellsToUpdate = null
        })
        .finally(() => {
          this.updatingRoutesInfo = false
        })
    },

    cellFocus (row, cell) {
      this.cellFocusIndex = cell
      this.rowFocusIndex = row
    },

    colourCell (color) {
      if (this.rowFocusIndex === null || this.cellFocusIndex === null) { return false }
      if (this.cellsToUpdate === null) { this.cellsToUpdate = {} }

      this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].hold_color = color
      this.cellsToUpdate[`${this.rowFocusIndex}-${this.cellFocusIndex - 1}`] = {
        rowIndex: this.rowFocusIndex,
        cellIndex: this.cellFocusIndex - 1,
        grade: this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].grade,
        hold_color: this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].hold_color,
        climbing_styles: this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].climbing_styles
      }
      const currentCell = document.querySelector(`#row-${this.rowFocusIndex}-cell-${this.cellFocusIndex}`)
      if (currentCell) {
        currentCell.focus()
      }
    },

    stylingCell (style) {
      if (this.rowFocusIndex === null || this.cellFocusIndex === null) { return false }
      if (this.cellsToUpdate === null) { this.cellsToUpdate = {} }

      if (this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].climbing_styles.includes(style)) {
        this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].climbing_styles.splice(
          this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].climbing_styles.indexOf(style),
          1
        )
      } else {
        this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].climbing_styles.push(style)
      }
      this.cellsToUpdate[`${this.rowFocusIndex}-${this.cellFocusIndex - 1}`] = {
        rowIndex: this.rowFocusIndex,
        cellIndex: this.cellFocusIndex - 1,
        grade: this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].grade,
        hold_color: this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].hold_color,
        climbing_styles: this.sheet.row_json[this.rowFocusIndex].routes[this.cellFocusIndex - 1].climbing_styles
      }
      const currentCell = document.querySelector(`#row-${this.rowFocusIndex}-cell-${this.cellFocusIndex}`)
      if (currentCell) {
        currentCell.focus()
      }
    },

    cellStyle (color, cell) {
      const styles = []
      if (color) {
        styles.push(`background-color: ${color}`)
        styles.push(`color: ${this.blackOrWhiteColor(color)}`)
      }
      if (cell.type === 'open') {
        styles.push('border-left-width: 3px')
      }
      return styles.join(';')
    },

    darkFieldColor (color) {
      if (color === null || color === '#00000000') {
        return this.$vuetify.theme.current.dark
      } else {
        return this.blackOrWhiteColor(color) !== 'rgb(0,0,0)'
      }
    },

    changeFocus (e) {
      const rowIndex = parseInt(e.target.getAttribute('data-row-index'))
      const cellIndex = parseInt(e.target.getAttribute('data-cell-index'))
      let nextCellIndex = null
      let nextRowIndex = null
      if (e.key === 'ArrowDown') {
        nextRowIndex = rowIndex + 1
        nextCellIndex = cellIndex
      } else if (e.key === 'ArrowUp') {
        nextRowIndex = rowIndex - 1
        nextCellIndex = cellIndex
      } else if (e.key === 'Tab' && !e.shiftKey) {
        nextRowIndex = rowIndex
        nextCellIndex = cellIndex + 3
      } else if (e.key === 'Tab' && e.shiftKey) {
        nextRowIndex = rowIndex
        nextCellIndex = cellIndex - 3
      }

      const nextCell = document.querySelector(`#row-${nextRowIndex}-cell-${nextCellIndex}`)
      if (nextCell !== null && nextCell !== undefined) {
        this.rowFocusIndex = nextRowIndex
        this.cellFocusIndex = nextCellIndex
        nextCell.focus()
        e.preventDefault()
      }
    },

    refBuild (rowIndex, cellIndex) {
      return `row-${rowIndex}-cell-${cellIndex}`
    }
  }
}
</script>

<style lang="scss">
.opening-sheet-container {
  .opening-sheet-edit-grade {
    .v-input {
      input {
        text-align: center;
        max-height: 45px !important;
        padding-top: 5px;
        padding-bottom: 5px;
      }
    }
  }

  .sheet-opening-header {
    width: 55px;
    span {
      transform: rotate(-45deg);
      display: block;
      white-space: nowrap
    }
  }
}
</style>
