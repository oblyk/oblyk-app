<template>
  <v-container v-if="guideBookPdf">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4 text-truncate">
          {{ $t('actions.edit') }}
          {{ guideBookPdf.name }}
        </h2>
        <guide-book-pdf-form
          :guide-book-pdf="guideBookPdf"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GuideBookPdfConcern, useGuideBookPdfConcern } from '~/concerns/GuideBookPdfConcern'
import GuideBookPdfForm from '~/components/guideBookPdfs/forms/GuideBookPdfForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GuideBookPdfForm },
  mixins: [GuideBookPdfConcern],

  setup () {
    return useGuideBookPdfConcern()
  },

  head () {
    return {
      title: this.$t('meta.guideBookPdfs.guideBookPdf.edit.title')
    }
  }
}
</script>
