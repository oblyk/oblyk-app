<template>
  <v-container>
    <spinner v-if="loadingPlaceOfSale" />

    <v-row v-if="!loadingPlaceOfSale" class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.editPlaceOfSale') }}
        </h2>
        <place-of-sale-form
          submit-methode="put"
          :place-of-sale="placeOfSale"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { PlaceOfSaleConcern } from '~/concerns/PlaceOfSaleConcern'
import Spinner from '~/components/layouts/Spiner'
import PlaceOfSaleForm from '~/components/placeOfSales/forms/PlaceOfSaleForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PlaceOfSaleForm, Spinner },
  mixins: [PlaceOfSaleConcern],

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Modifier le point de vente'
      },
      en: {
        metaTitle: 'Edit place of sale'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>
