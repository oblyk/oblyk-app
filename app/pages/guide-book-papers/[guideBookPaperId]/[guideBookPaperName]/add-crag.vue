<template>
  <div>
    <page-header :title="$t('components.guideBookPaper.addCragInGuide')" />
    <v-container v-if="guideBookPaper">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <add-crag-in-guide-book-form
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
import AddCragInGuideBookForm from '~/components/guideBookPaperCrags/forms/AddCragInGuideBookForm'

definePageMeta({ inBackStack: false, orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AddCragInGuideBookForm },
  mixins: [GuideBookPaperConcern],

  setup () {
    return useGuideBookPaperConcern()
  },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.guideBookPaper.addCrag.title', { name: this.guideBookPaper?.name })
    }
  }
}
</script>
