<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: guideBookPdf?.name || '…' })"
      :back-to="guideBookPdf?.crag?.app_path"
    />
    <v-container v-if="guideBookPdf">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <guide-book-pdf-form
            :guide-book-pdf="guideBookPdf"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GuideBookPdfConcern, useGuideBookPdfConcern } from '~/concerns/GuideBookPdfConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookPdfForm from '~/components/guideBookPdfs/forms/GuideBookPdfForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GuideBookPdfForm },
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
