<template>
  <div class="border rounded pt-2" style="border-color: #ffc107">
    <h2
      class="text-headline-small pl-2"
      :class="$vuetify.theme.current.dark ? 'text-amber' : 'text-amber-darken-3'"
    >
      <v-icon
        color="amber"
        class="vertical-align-sub mr-1"
      >
        {{ mdiShimmer }}
      </v-icon>
      {{ $t('components.guideBookPaper.nextVersionTitle') }}
    </h2>
    <guide-book-paper-small-card
      v-if="guideBookPaper"
      :guide-book-paper="guideBookPaper"
    />
  </div>
</template>

<script>
import { mdiShimmer } from '@mdi/js'
import GuideBookPaperSmallCard from '@/components/guideBookPapers/GuideBookPaperSmallCard'

export default {
  name: 'GuideBookPaperNextVersion',
  components: { GuideBookPaperSmallCard },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiShimmer
    }
  }
}
</script>
