<template>
  <div>
    <v-card-title class="text-title-large font-weight-regular">
      <v-icon start size="small">
        {{ mdiStore }}
      </v-icon>
      {{ $t('components.guideBookPaper.pointOfSale') }}
    </v-card-title>
    <v-card-text>
      <spinner v-if="loadingPlaceOfSales" :full-height="false" />
      <div v-if="!loadingPlaceOfSales">
        <place-of-sale-card
          v-for="placeOfSale in placeOfSales"
          :key="`place-of-sale-${placeOfSale.id}`"
          :place-of-sale="placeOfSale"
          class="mb-2"
          :get-place-of-sales="getPlaceOfSales"
        />

        <p
          v-if="placeOfSales.length === 0"
          class="text-center text-disabled mb-4"
        >
          {{ $t('components.placeOfSale.noPlace') }}
        </p>

        <client-only>
          <div
            v-if="$auth.loggedIn"
            class="text-right mt-3"
          >
            <v-btn
              :to="`${guideBookPaper.app_path}/place-of-sales/new?redirect_to=${$route.fullPath}`"
              variant="text"
              size="small"
              color="primary"
            >
              <v-icon start size="small">
                {{ mdiStorePlus }}
              </v-icon>
              {{ $t('actions.addPlaceOfSale') }}
            </v-btn>
          </div>
        </client-only>
      </div>
    </v-card-text>
  </div>
</template>

<script>
import { mdiStore, mdiStorePlus } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import PlaceOfSaleCard from '@/components/placeOfSales/PlaceOfSaleCard'
import Spinner from '@/components/layouts/Spiner'

export default {
  name: 'GuideBookPaperPlaceOfSales',
  components: { Spinner, PlaceOfSaleCard },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiStore,
      mdiStorePlus
    }
  },

  data () {
    return {
      loadingPlaceOfSales: true,
      placeOfSales: []
    }
  },

  mounted () {
    this.getPlaceOfSales()
  },

  methods: {
    getPlaceOfSales () {
      this.loadingPlaceOfSales = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/guide_book_papers/${this.guideBookPaper.id}/place_of_sales`)
        .then((resp) => {
          this.placeOfSales = resp.data
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'placeOfSale')
        })
        .finally(() => {
          this.loadingPlaceOfSales = false
        })
    }
  }
}
</script>
