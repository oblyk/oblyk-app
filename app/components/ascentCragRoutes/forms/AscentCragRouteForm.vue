<template>
  <div>
    <v-form @submit.prevent="submit()">
      <!-- Ascent status -->
      <ascent-status-input
        v-model="data.ascent_status"
        :with-sent="isEditingForm()"
        :with-repetition="repetition"
      />

      <!-- Roping mode (lead, etc.) -->
      <roping-status-input
        v-if="ropable()"
        v-model="data.roping_status"
        :multi-pith-roping-statuses="multiPitchRopingStatus()"
        :sport-climbing-roping-statuses="sportClimbingPitchRopingStatus()"
      />

      <!-- Released at -->
      <date-picker-input
        v-model="data.released_at"
        :icon="mdiCalendar"
        :label="$t('models.ascentCragRoute.released_at')"
      />

      <!-- Number of attempt -->
      <v-text-field
        v-model="data.attempt"
        variant="outlined"
        :prepend-inner-icon="mdiRedoVariant"
        type="number"
        :label="$t('models.ascentCragRoute.attempt')"
      />

      <!-- Sections choice -->
      <div
        v-if="cragRoute.sections.length > 1"
        class="mb-7"
      >
        <p class="text-title-small mb-4">
          {{ $t('components.ascentCragRoute.pitchMade') }} :
        </p>
        <div
          v-for="(section, index) in cragRoute.sections"
          :key="`section-${index}`"
        >
          <v-checkbox
            v-model="data.selected_sections"
            :label="section.grade ? `L.${index + 1} - ${section.grade}` : `L.${index + 1}`"
            :value="index"
            hide-details
          />
        </div>
      </div>

      <p class="text-title-small mb-4">
        {{ $t('components.ascentCragRoute.myOpinion', { name: cragRoute.name }) }}
      </p>

      <!-- Note -->
      <note-input v-model="data.note" />

      <!-- Hardness status -->
      <hardness-status-input
        v-if="cragRoute.sections.length === 1"
        v-model="data.hardness_status"
        :label="$t('models.ascentCragRoute.hardness_status')"
      />

      <!-- Comment -->
      <markdown-input
        v-model="data.comment"
        :label="$t('models.ascentCragRoute.comment')"
      />

      <!-- Private comment -->
      <v-checkbox
        v-model="data.private_comment"
        :label="$t('models.ascentCragRoute.private_comment')"
      />

      <submit-form
        :go-back-btn="backBtn"
        :overlay="submitOverlay"
        :submit-local-key="isEditingForm() ? 'actions.edit' : 'actions.add'"
      />
    </v-form>
  </div>
</template>

<script>
import { mdiCalendar, mdiRedoVariant } from '@mdi/js'
import { DateHelpers } from '@/mixins/DateHelpers'
import { FormHelpers } from '@/mixins/FormHelpers'
import { CragRouteHelpers } from '~/mixins/CragRouteHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import RopingStatusInput from '@/components/forms/RopingStatusInput'
import AscentStatusInput from '@/components/forms/AscentStatusInput'
import DatePickerInput from '@/components/forms/DatePickerInput'
import NoteInput from '@/components/forms/NoteInput'
import MarkdownInput from '@/components/forms/MarkdownInput'
import HardnessStatusInput from '@/components/forms/HardnessStatusInput'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'AscentCragRouteForm',
  components: {
    HardnessStatusInput,
    MarkdownInput,
    NoteInput,
    DatePickerInput,
    AscentStatusInput,
    RopingStatusInput,
    SubmitForm
  },
  mixins: [
    FormHelpers,
    DateHelpers,
    CragRouteHelpers
  ],

  props: {
    cragRoute: {
      type: Object,
      required: true
    },
    ascentCragRoute: {
      type: Object,
      default: null
    },
    repetition: {
      type: Boolean,
      default: false
    },
    callback: {
      type: Function,
      default: null
    },
    backBtn: {
      type: Boolean,
      default: true
    }
  },

  setup () {
    return {
      mdiCalendar,
      mdiRedoVariant
    }
  },

  data () {
    return {
      data: {
        id: this.ascentCragRoute?.id,
        ascent_status: this.ascentCragRoute?.ascent_status || (this.repetition ? 'repetition' : 'red_point'),
        roping_status: this.ascentCragRoute?.roping_status || 'lead_climb',
        attempt: this.ascentCragRoute?.attempt,
        released_at: this.ascentCragRoute?.released_at || this.ISODateToday(),
        note: this.ascentCragRoute?.note,
        hardness_status: this.ascentCragRoute?.hardness_status,
        comment: this.ascentCragRoute?.comment,
        private_comment: this.ascentCragRoute?.private_comment || false,
        selected_sections: this.ascentCragRoute?.sections_done || this.cragRoute.sections.map((section, index) => index),
        crag_route_id: this.ascentCragRoute?.crag_route_id || this.cragRoute.id
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = this.isEditingForm()
        ? new OblykApi(this.$axios, this.$auth).put(`/ascent_crag_routes/${this.data.id}`, { ascent_crag_route: this.data })
        : new OblykApi(this.$axios, this.$auth).post('/ascent_crag_routes', { ascent_crag_route: this.data })

      promise
        .then(() => {
          this.$auth.fetchUser()
          if (this.callback) {
            this.callback()
          } else {
            this.$backStack.leaveForm(this.cragRoute.app_path)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'ascentCragRoute')
        })
        .then(() => {
          this.submitOverlay = false
        })
    },

    ropable () {
      return this.isRopable(this.cragRoute.climbing_type)
    },

    multiPitchRopingStatus () {
      if (this.isEditingForm()) { return true }
      return this.ropable() && !['sport_climbing'].includes(this.cragRoute.climbing_type)
    },

    sportClimbingPitchRopingStatus () {
      if (this.isEditingForm()) { return true }
      return this.ropable() && !['multi_pitch'].includes(this.cragRoute.climbing_type)
    }
  }
}
</script>
