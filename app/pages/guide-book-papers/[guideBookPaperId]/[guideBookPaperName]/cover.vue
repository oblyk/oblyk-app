<template>
  <v-container v-if="guideBookPaper">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.changeCover') }}
        </h2>
        <guide-book-paper-cover-form
          :guide-book-paper="guideBookPaper"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GuideBookPaperConcern, useGuideBookPaperConcern } from '~/concerns/GuideBookPaperConcern'
import GuideBookPaperCoverForm from '~/components/guideBookPapers/forms/GuideBookPaperCoverForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GuideBookPaperCoverForm },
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
