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

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter un topo'
      },
      en: {
        metaTitle: 'Add guide book'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>
