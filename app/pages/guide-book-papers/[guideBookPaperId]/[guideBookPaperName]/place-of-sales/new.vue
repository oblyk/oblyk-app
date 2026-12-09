<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.addPlaceOfSale') }}
        </h2>
        <place-of-sale-form method="post" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import PlaceOfSaleForm from '~/components/placeOfSales/forms/PlaceOfSaleForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PlaceOfSaleForm },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter un point de vente'
      },
      en: {
        metaTitle: 'Add a place of sale'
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
