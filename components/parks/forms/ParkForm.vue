<template>
  <div>
    <spinner v-if="loadingGeoJson" />

    <v-form
      v-if="!loadingGeoJson"
      @submit.prevent="submit()"
    >
      <v-textarea
        v-model="data.description"
        outlined
        required
        hide-details
        class="mb-2"
        :label="$t('models.park.description')"
      />

      <client-only
        v-if="map"
      >
        <map-input
          v-model="localization"
          :default-latitude="data.latitude || crag.latitude"
          :default-longitude="data.longitude || crag.longitude"
          :geo-jsons="geoJsons"
          :default-zoom="15"
          style-map="outdoor"
          class="mb-3"
        />
      </client-only>

      <submit-form
        class="mt-2"
        :rounded-overlay="true"
        :go-back-btn="backBtn"
        :overlay="submitOverlay"
        :submit-local-key="submitText()"
      />
    </v-form>
  </div>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '@/components/layouts/Spiner'
import Crag from '~/models/Crag'
import Park from '~/models/Park'
const MapInput = () => import('@/components/forms/MapInput')

export default {
  name: 'ParkForm',
  components: { Spinner, MapInput, SubmitForm },
  mixins: [FormHelpers],
  props: {
    crag: {
      type: Object,
      default: null
    },
    park: {
      type: Object,
      default: null
    },
    callback: {
      type: Function,
      default: null
    },
    map: {
      type: Boolean,
      default: true
    },
    backBtn: {
      type: Boolean,
      default: true
    }
  },

  data () {
    return {
      geoJsons: null,
      loadingGeoJson: true,
      localization: {
        latitude: (this.park || {}).latitude,
        longitude: (this.park || {}).longitude
      },
      data: {
        id: (this.park || {}).id,
        description: (this.park || {}).description,
        latitude: (this.park || {}).latitude,
        longitude: (this.park || {}).longitude,
        crag_id: (this.park || {}).crag_id || this.crag.id
      }
    }
  },

  watch: {
    localization: {
      handler () {
        this.data.latitude = this.localization.latitude
        this.data.longitude = this.localization.longitude
      },
      deep: true
    },
    'park.latitude' () {
      this.data.latitude = this.park.latitude
    },
    'park.longitude' () {
      this.data.longitude = this.park.longitude
    }
  },

  mounted () {
    if (this.map) {
      this.getGeoJsonAround()
    } else {
      this.loadingGeoJson = false
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm()) ? new OblykApi(this.$axios, this.$auth).put(`/public/crags/${this.data.crag_id}/parks/${this.data.id}`, { park: this.data }) : new OblykApi(this.$axios, this.$auth).post(`/public/crags/${this.data.crag_id}/parks`, { park: this.data })

      promise
        .then((resp) => {
          if (this.callback) {
            const park = new Park({ attributes: resp.data })
            this.callback(park)
          } else {
            const crag = new Crag({ attributes: this.crag })
            this.$router.push(`${crag.path}/maps`)
          }
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'park')
        })
        .then(() => {
          this.submitOverlay = false
        })
    },

    getGeoJsonAround () {
      this.loadingGeoJson = true
      const parkId = (this.isEditingForm() ? this.park.id : null)
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.data.crag_id}/parks/geo_json_around`, {
          exclude_id: parkId,
          minimalistic: true
        })
        .then((resp) => {
          this.geoJsons = { features: resp.data.features }
        })
        .finally(() => {
          this.loadingGeoJson = false
        })
    }
  }
}
</script>
