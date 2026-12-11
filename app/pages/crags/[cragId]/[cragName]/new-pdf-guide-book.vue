<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.addPdfGuideBook') }}
        </h2>
        <guide-book-pdf-form
          submit-methode="post"
          :crag-id="$route.params.cragId"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import GuideBookPdfForm from '~/components/guideBookPdfs/forms/GuideBookPdfForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GuideBookPdfForm },

  head () {
    return {
      title: this.$t('meta.crags.crag.newPdfGuideBook.title')
    }
  }
}
</script>
