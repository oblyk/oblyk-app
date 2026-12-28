<template>
  <div>
    <page-header :title="$t('actions.addPlaceOfSale')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <place-of-sale-form method="post" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import PlaceOfSaleForm from '~/components/placeOfSales/forms/PlaceOfSaleForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, PlaceOfSaleForm },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.guideBookPaper.placeOfSales.new.title')
    }
  }
}
</script>
