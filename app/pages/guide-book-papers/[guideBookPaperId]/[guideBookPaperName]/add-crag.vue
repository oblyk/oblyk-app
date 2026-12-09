<template>
  <v-container v-if="guideBookPaper">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h1 class="mb-4">
          {{ $t('components.guideBookPaper.addCragInGuide') }}
        </h1>

        <add-crag-in-guide-book-form
          :guide-book-paper="guideBookPaper"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GuideBookPaperConcern, useGuideBookPaperConcern } from '~/concerns/GuideBookPaperConcern'
import AddCragInGuideBookForm from '~/components/guideBookPaperCrags/forms/AddCragInGuideBookForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AddCragInGuideBookForm },
  mixins: [GuideBookPaperConcern],

  setup () {
    return useGuideBookPaperConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter un site à {name}'
      },
      en: {
        metaTitle: 'Add crag in {name}'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.guideBookPaper?.name })
    }
  }
}
</script>
