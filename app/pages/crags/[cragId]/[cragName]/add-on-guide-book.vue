<template>
  <div>
    <page-header :title="$t('components.crag.addThisCragInGuideBook')" />
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <add-guide-book-on-crag-form :crag="crag" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'
import PageHeader from '~/components/layouts/PageHeader'
import AddGuideBookOnCragForm from '~/components/guideBookPaperCrags/forms/AddGuideBookOnCragForm'

definePageMeta({ inBackStack: false, orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AddGuideBookOnCragForm },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.addOnGuideBook.title', { name: this.crag?.name })
    }
  }
}
</script>
