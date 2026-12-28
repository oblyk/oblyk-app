<template>
  <div>
    <page-header :title="$t('actions.addPdfGuideBook')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <guide-book-pdf-form
            submit-methode="post"
            :crag-id="$route.params.cragId"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookPdfForm from '~/components/guideBookPdfs/forms/GuideBookPdfForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GuideBookPdfForm },

  head () {
    return {
      title: this.$t('meta.crags.crag.newPdfGuideBook.title')
    }
  }
}
</script>
