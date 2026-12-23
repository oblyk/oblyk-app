<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.name"
      variant="outlined"
      required
      :label="$t('models.guideBookPaper.name')"
    />

    <v-text-field
      v-model="data.author"
      variant="outlined"
      :label="$t('models.guideBookPaper.author')"
    />

    <v-text-field
      v-model="data.editor"
      variant="outlined"
      :label="$t('models.guideBookPaper.editor')"
    />

    <v-text-field
      v-model="data.publication_year"
      variant="outlined"
      type="number"
      :label="$t('models.guideBookPaper.publication_year')"
    />

    <funding-status-input v-model="data.funding_status" />

    <v-text-field
      v-model="price"
      variant="outlined"
      type="number"
      :append-inner-icon="mdiCurrencyEur"
      :label="$t('models.guideBookPaper.price_euro')"
    />

    <v-text-field
      v-model="data.ean"
      variant="outlined"
      :label="$t('models.guideBookPaper.ean')"
    />

    <v-text-field
      v-model="data.number_of_page"
      variant="outlined"
      type="number"
      :append-inner-icon="mdiBookOpenPageVariant"
      :label="$t('models.guideBookPaper.number_of_page')"
    />

    <v-text-field
      v-model="data.weight"
      variant="outlined"
      type="number"
      :label="$t('models.guideBookPaper.weight_in_gram')"
    />

    <close-form />
    <submit-form
      :overlay="submitOverlay"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { mdiCurrencyEur, mdiBookOpenPageVariant } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CloseForm from '@/components/forms/CloseForm'
import FundingStatusInput from '@/components/forms/FundingStatusInput'

export default {
  name: 'GuideBookPaperForm',
  components: { FundingStatusInput, CloseForm, SubmitForm },
  mixins: [FormHelpers],
  props: {
    guideBookPaper: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiCurrencyEur,
      mdiBookOpenPageVariant
    }
  },

  data () {
    return {
      data: {
        id: this.guideBookPaper?.id,
        name: this.guideBookPaper?.name,
        author: this.guideBookPaper?.author,
        editor: this.guideBookPaper?.editor,
        publication_year: this.guideBookPaper?.publication_year,
        funding_status: this.guideBookPaper?.funding_status,
        price_cents: this.guideBookPaper?.price_cents,
        ean: this.guideBookPaper?.ean,
        number_of_page: this.guideBookPaper?.number_of_page,
        weight: this.guideBookPaper?.weight,
        add_crag_id: null
      },
      price: this.guideBookPaper?.price_cents && this.guideBookPaper?.price_cents !== 0 ? this.guideBookPaper?.price_cents / 100 : null
    }
  },

  watch: {
    price () {
      if (this.price) {
        this.data.price_cents = this.price * 100
      }
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    const addCragId = urlParams.get('add_crag_id')
    if (addCragId) { this.data.add_crag_id = addCragId }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/public/guide_book_papers/${this.data.id}`, {
          guide_book_paper: this.data
        })
        : new OblykApi(this.$axios, this.$auth).post('/public/guide_book_papers', {
          guide_book_paper: this.data
        })

      promise
        .then((resp) => {
          this.$router.push(resp.data.app_path)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'guideBookPaper')
        })
        .then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
