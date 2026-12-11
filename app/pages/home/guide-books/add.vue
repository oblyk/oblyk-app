<template>
  <div>
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.guideBookPaper.addGuideBookInMyLibrary') }}
          </h2>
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
import AddGuideBookOnLibraryForm from '~/components/guideBookPaperCrags/forms/AddGuideBookOnLibraryForm.vue'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { AddGuideBookOnLibraryForm },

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
