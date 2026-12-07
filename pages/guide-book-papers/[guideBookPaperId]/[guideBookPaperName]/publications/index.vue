<template>
  <v-container>
    <publication-list
      v-if="guideBookPaper"
      :publishable="guideBookPaper"
      publishable-type="GuideBookPaper"
    />
  </v-container>
</template>
<script>
import PublicationList from '~/components/publications/PublicationList'

definePageMeta({ scrollToTop: true })

export default {
  components: {
    PublicationList
  },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  }
}
</script>
