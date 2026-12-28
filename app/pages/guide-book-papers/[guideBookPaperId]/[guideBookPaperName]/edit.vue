<template>
  <div>
    <page-header :title="$t('actions.editName', { name: guideBookPaper?.name || '…' })" />
    <v-container v-if="guideBookPaper">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <guide-book-paper-form
            :guide-book-paper="guideBookPaper"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GuideBookPaperConcern, useGuideBookPaperConcern } from '~/concerns/GuideBookPaperConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookPaperForm from '~/components/guideBookPapers/forms/GuideBookPaperForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GuideBookPaperForm },
  mixins: [GuideBookPaperConcern],

  setup () {
    return useGuideBookPaperConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.guideBookPaper?.name })
    }
  }
}
</script>
