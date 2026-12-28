<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.title"
      variant="outlined"
      :label="$t('models.gymOpeningSheet.title')"
      class="required-field"
      required
    />

    <v-textarea
      v-model="data.description"
      variant="outlined"
      :label="$t('models.gymOpeningSheet.description')"
    />

    <v-text-field
      v-model="data.number_of_columns"
      variant="outlined"
      type="number"
      :label="$t('models.gymOpeningSheet.number_of_columns')"
      class="required-field"
      required
    />

    <div class="border rounded pa-3 mb-4">
      <div class="mb-1 d-flex">
        <div>
          Sélectionnez les secteurs pour votre fiche :
        </div>
        <div class="ml-auto">
          <v-btn-toggle v-model="sectorSort" size="small">
            <v-btn value="name">
              <v-icon>
                {{ mdiSortAlphabeticalAscending }}
              </v-icon>
            </v-btn>
            <v-btn value="date">
              <v-icon>
                {{ mdiSortCalendarAscending }}
              </v-icon>
            </v-btn>
          </v-btn-toggle>
        </div>
      </div>
      <v-treeview
        v-model="data.gym_sector_ids"
        :items="sortTreeRoutes"
        item-title="name"
        selectable
        color="indoor"
        select-strategy="classic"
        open-on-click
        rounded
      >
        <template #append="{ item }">
          <span
            v-if="item.last_opening_date"
            class="text-disabled"
            :title="humanizeDate(item.last_opening_date)"
          >
            Ouvert {{ dateFromNow(item.last_opening_date) }}
          </span>
        </template>
      </v-treeview>
    </div>

    <submit-form
      :go-back-btn="false"
      :overlay="submitOverlay"
      submit-btn-color="indoor"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { mdiSortCalendarAscending, mdiSortAlphabeticalAscending } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SubmitForm from '@/components/forms/SubmitForm'
import { DateHelpers } from '~/mixins/DateHelpers'

export default {
  name: 'GymOpeningSheetForm',
  components: {
    SubmitForm
  },
  mixins: [FormHelpers, DateHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    },
    treeRoutes: {
      type: Array,
      default: null
    },
    gymOpeningSheet: {
      type: Object,
      default: null
    },
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiSortCalendarAscending,
      mdiSortAlphabeticalAscending
    }
  },

  data () {
    return {
      sectorSort: 'name',
      data: {
        id: this.gymOpeningSheet?.id,
        title: this.gymOpeningSheet?.title,
        description: this.gymOpeningSheet?.description,
        number_of_columns: this.gymOpeningSheet?.number_of_columns || 8,
        gym_id: this.gym.id,
        gym_space_id: null,
        gym_sector_ids: []
      }
    }
  },

  computed: {
    sortTreeRoutes () {
      if (this.sectorSort === 'name') {
        for (const child of this.treeRoutes) {
          child.children.sort((a, b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0))
        }
      } else if (this.sectorSort === 'date') {
        for (const child of this.treeRoutes) {
          child.children.sort((a, b) => (a.last_opening_date > b.last_opening_date) ? 1 : ((b.last_opening_date > a.last_opening_date) ? -1 : 0))
        }
      }
      return this.treeRoutes
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const gymOpeningSheet = {
        ...this.data,
        gym_sector_ids: this.data.gym_sector_ids.filter(id => Number.isInteger(id))
      }
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/gyms/${this.data.gym_id}/gym_opening_sheets/${this.data.id}`, {
          gym_opening_sheet: gymOpeningSheet
        })
        : new OblykApi(this.$axios, this.$auth).post(`/gyms/${this.data.gym_id}/gym_opening_sheets`, {
          gym_opening_sheet: gymOpeningSheet
        })

      promise
        .then((resp) => {
          if (this.callback) {
            this.callback(resp.data)
          } else {
            this.$backStack.leaveForm(`${this.gym.app_path}/admins/opening-sheets/${resp.data.id}`)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'GymOpeningSheet')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
