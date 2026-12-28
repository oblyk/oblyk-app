<template>
  <div>
    <page-header :title="$t('components.guideBookPaper.addGuideBookInMyLibrary')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <p class="mb-4">
            {{ $t('components.guideBookPaper.addInLibraryPart1') }}
            <v-icon>{{ mdiBookshelf }}</v-icon>
            {{ $t('components.guideBookPaper.addInLibraryPart2') }}
          </p>
          <add-guide-book-on-library-form />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { mdiBookshelf } from '@mdi/js'
import PageHeader from '~/components/layouts/PageHeader'
import AddGuideBookOnLibraryForm from '~/components/guideBookPaperCrags/forms/AddGuideBookOnLibraryForm.vue'

definePageMeta({ inBackStack: false, middleware: ['auth'] })

export default {
  components: { PageHeader, AddGuideBookOnLibraryForm },

  setup () {
    return {
      mdiBookshelf
    }
  },

  head () {
    return {
      title: this.$t('meta.home.guideBooks.add.title')
    }
  }
}
</script>
