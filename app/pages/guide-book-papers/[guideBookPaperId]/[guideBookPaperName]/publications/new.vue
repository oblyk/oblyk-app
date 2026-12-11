<template>
  <v-container>
    <v-skeleton-loader
      v-if="!guideBookPaper"
      type="article"
    />
    <publication-form
      v-else
      publishable-type="GuideBookPaper"
      :publishable="guideBookPaper"
    />
  </v-container>
</template>

<script>
import PublicationForm from '~/components/publications/forms/PublicationForm'

definePageMeta({ middleware: ['auth'], scrollToTop: true })

export default {
  components: { PublicationForm },

  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.guideBookPaper.publications.new.title')
    }
  }
}
</script>
