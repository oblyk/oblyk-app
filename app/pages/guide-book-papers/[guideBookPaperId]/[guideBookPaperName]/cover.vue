<template>
  <div>
    <page-header :title="$t('actions.changeCover')" />
    <v-container v-if="guideBookPaper">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <guide-book-paper-cover-form
            :guide-book-paper="guideBookPaper"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GuideBookPaperConcern, useGuideBookPaperConcern } from '~/concerns/GuideBookPaperConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookPaperCoverForm from '~/components/guideBookPapers/forms/GuideBookPaperCoverForm'

definePageMeta({ inBackStack: false, orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GuideBookPaperCoverForm },
  mixins: [GuideBookPaperConcern],

  setup () {
    return useGuideBookPaperConcern()
  },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.guideBookPaper.cover.title', { name: this.guideBookPaper?.name })
    }
  }
}
</script>
