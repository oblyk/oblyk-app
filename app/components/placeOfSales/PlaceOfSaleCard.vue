<template>
  <div class="place-of-sale-card">
    <p class="font-weight-bold">
      {{ placeOfSale.name }}
    </p>
    <p v-if="placeOfSale.url">
      <v-icon start size="small">
        {{ mdiLink }}
      </v-icon>
      <a :href="safeUrl(placeOfSale.url)">{{ placeOfSale.url }}</a>
    </p>
    <p v-if="placeOfSale.description">
      <v-icon start size="small">
        {{ mdiFormatAlignJustify }}
      </v-icon>
      {{ placeOfSale.description }}
    </p>
    <p v-if="placeOfSale.city || placeOfSale.address || placeOfSale.postal_code" class="mb-4">
      <v-icon start size="small">
        {{ mdiMapMarker }}
      </v-icon>
      {{ placeOfSale.address }}, {{ placeOfSale.postal_code }} {{ placeOfSale.city }}, {{ placeOfSale.country }}
    </p>
    <owner-label
      :owner="placeOfSale.creator"
      :history="placeOfSale.history"
      :edit-path="`/guide-book-papers/${placeOfSale.guide_book_paper_id}/guide/place-of-sales/${placeOfSale.id}/edit?redirect_to=${$route.fullPath}`"
      :delete-function="deletePlaceOfSale"
      :reports="{ type: 'PlaceOfSale', id: placeOfSale.id }"
    />
  </div>
</template>

<script>
import { mdiLink, mdiFormatAlignJustify, mdiMapMarker } from '@mdi/js'
import OwnerLabel from '@/components/users/OwnerLabel'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { safeUrl } from '~/services/html/safeHtml'

export default {
  name: 'PlaceOfSaleCard',
  components: { OwnerLabel },
  props: {
    placeOfSale: {
      type: Object,
      required: true
    },
    getPlaceOfSales: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      safeUrl,
      mdiLink,
      mdiFormatAlignJustify,
      mdiMapMarker
    }
  },

  methods: {
    deletePlaceOfSale () {
      if (confirm(this.$t('actions.areYouSur'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/public/guide_book_papers/${this.placeOfSale.guide_book_paper_id}/place_of_sales/${this.placeOfSale.id}`)
          .then(() => {
            this.getPlaceOfSales()
          })
          .catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'placeOfSale')
          })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.place-of-sale-card {
  border-radius: 5px;
  padding: 10px;
}

.v-theme--light {
  .place-of-sale-card {
    background-color: #f5f5f5;
  }
}

.v-theme--dark {
  .place-of-sale-card {
    background-color: #121212;
  }
}
</style>
