<template>
  <div>
    <page-header :title="$t('actions.editPlaceOfSale')" />
    <v-container>
      <spinner v-if="loadingPlaceOfSale" />

      <v-row v-if="!loadingPlaceOfSale" class="justify-center">
        <v-col class="global-form-width">
          <place-of-sale-form
            submit-methode="put"
            :place-of-sale="placeOfSale"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { PlaceOfSaleConcern } from '~/concerns/PlaceOfSaleConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import PlaceOfSaleForm from '~/components/placeOfSales/forms/PlaceOfSaleForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, PlaceOfSaleForm, Spinner },
  mixins: [PlaceOfSaleConcern],

  head () {
    return {
      title: this.$t('meta.guideBookPapers.guideBookPaper.placeOfSales.placeOfSale.edit.title')
    }
  }
}
</script>
