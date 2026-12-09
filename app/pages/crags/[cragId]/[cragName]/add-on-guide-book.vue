<template>
  <div>
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.crag.addThisCragInGuideBook') }}
          </h2>
          <add-guide-book-on-crag-form :crag="crag" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'
import AddGuideBookOnCragForm from '~/components/guideBookPaperCrags/forms/AddGuideBookOnCragForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AddGuideBookOnCragForm },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter un topo à {name}'
      },
      en: {
        metaTitle: 'Add paper guide at {name}'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.crag?.name })
    }
  }
}
</script>
