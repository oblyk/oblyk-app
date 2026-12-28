<template>
  <v-form @submit.prevent="submit()">
    <v-select
      v-model="data.crag_sector_id"
      :items="crag.sectors"
      item-title="name"
      item-value="id"
      :label="$t('models.rockBar.crag_sector_id')"
      :hint="$t('components.crag.explainRockBarSector')"
      persistent-hint
      variant="outlined"
      clearable
    />

    <submit-form
      class="mt-4"
      :rounded-overlay="true"
      :go-back-btn="backBtn"
      :overlay="submitOverlay"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'RockBarFrom',
  components: {
    SubmitForm
  },
  mixins: [FormHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    },
    rockBar: {
      type: Object,
      default: null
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

  data () {
    return {
      data: {
        id: (this.rockBar || {}).id,
        polyline: (this.rockBar || {}).polyline,
        crag_sector_id: (this.rockBar || {}).crag_sector_id,
        crag_id: (this.rockBar || {}).crag_id || this.crag.id
      }
    }
  },

  watch: {
    'rockBar.polyline' () {
      this.data.polyline = this.rockBar.polyline
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true

      const promise = (this.isEditingForm()) ? new OblykApi(this.$axios, this.$auth).put(`/public/crags/${this.data.crag_id}/rock_bars/${this.data.id}`, { rock_bar: this.data }) : new OblykApi(this.$axios, this.$auth).post(`/public/crags/${this.data.crag_id}/rock_bars`, { rock_bar: this.data })
      promise
        .then((resp) => {
          if (this.callback) {
            this.callback(resp.data)
          } else {
            this.$backStack.leaveForm(`${this.crag.app_path}/maps`)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'approach')
        })
        .then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
