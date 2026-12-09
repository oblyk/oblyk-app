<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.name"
      variant="outlined"
      :label="$t('models.placeOfSale.name')"
      required
    />

    <v-textarea
      v-model="data.description"
      variant="outlined"
      :label="$t('models.placeOfSale.description')"
    />

    <client-only>
      <map-input
        v-model="localization"
        :default-latitude="data.latitude"
        :default-longitude="data.longitude"
        :default-zoom="isEditingForm() ? 10 : 4"
        style-map="street"
        class="mb-3"
      />
    </client-only>

    <v-text-field
      v-model="data.address"
      variant="outlined"
      :label="$t('models.placeOfSale.address')"
    />

    <v-row>
      <v-col cols="4">
        <v-text-field
          v-model="data.postal_code"
          variant="outlined"
          :label="$t('models.placeOfSale.postal_code')"
        />
      </v-col>
      <v-col cols="8">
        <v-text-field
          v-model="data.city"
          variant="outlined"
          :label="$t('models.placeOfSale.city')"
        />
      </v-col>
    </v-row>

    <v-text-field
      v-model="data.url"
      variant="outlined"
      :label="$t('models.placeOfSale.url')"
    />

    <close-form />
    <submit-form :overlay="submitOverlay" />
  </v-form>
</template>
<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import SubmitForm from '@/components/forms/SubmitForm'
import CloseForm from '@/components/forms/CloseForm'
import { FormHelpers } from '@/mixins/FormHelpers'
const MapInput = defineAsyncComponent(() => import('@/components/forms/MapInput'))

export default {
  name: 'PlaceOfSaleForm',
  components: { CloseForm, SubmitForm, MapInput },
  mixins: [FormHelpers],
  props: {
    placeOfSale: {
      type: Object,
      default: null
    }
  },

  data () {
    return {
      redirectTo: null,
      localization: {
        latitude: (this.placeOfSale || {}).latitude,
        longitude: (this.placeOfSale || {}).longitude,
        postal_code: (this.placeOfSale || {}).postal_code,
        code_country: (this.placeOfSale || {}).code_country,
        country: (this.placeOfSale || {}).country,
        city: (this.placeOfSale || {}).city,
        region: (this.placeOfSale || {}).region,
        address: (this.placeOfSale || {}).address
      },
      data: {
        id: (this.placeOfSale || {}).id,
        guide_book_paper_id: (this.placeOfSale || {}).guide_book_paper_id || this.$route.params.guideBookPaperId,
        name: (this.placeOfSale || {}).name,
        description: (this.placeOfSale || {}).description,
        address: (this.placeOfSale || {}).address,
        postal_code: (this.placeOfSale || {}).postal_code,
        code_country: (this.placeOfSale || {}).code_country,
        country: (this.placeOfSale || {}).country,
        city: (this.placeOfSale || {}).city,
        url: (this.placeOfSale || {}).url,
        latitude: (this.placeOfSale || {}).latitude,
        longitude: (this.placeOfSale || {}).longitude
      }
    }
  },

  watch: {
    localization: {
      handler () {
        this.data.latitude = this.localization.latitude
        this.data.longitude = this.localization.longitude
        this.data.postal_code = this.localization.postal_code
        this.data.country_code = this.localization.country_code
        this.data.country = this.localization.country
        this.data.city = this.localization.city
        this.data.address = this.localization.address
      },
      deep: true
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm()) ? new OblykApi(this.$axios, this.$auth).put(`/public/guide_book_papers/${this.data.guide_book_paper_id}/place_of_sales/${this.data.id}`, { place_of_sale: this.data }) : new OblykApi(this.$axios, this.$auth).post(`/public/guide_book_papers/${this.data.guide_book_paper_id}/place_of_sales`, { place_of_sale: this.data })

      promise
        .then(() => {
          this.$router.push(this.redirectTo)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'placeOfSale')
        })
        .then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
