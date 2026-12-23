<template>
  <div
    v-if="guideBookPaper"
    class="guide-book-paper-preview px-3"
  >
    <!-- Name, year, author and add-to-library button -->
    <div class="d-flex align-center">
      <div class="flex-grow-1 overflow-hidden">
        <h2 class="text-headline-medium font-weight-bold">
          {{ guideBookPaper.name }}
        </h2>
        <p class="text-medium-emphasis text-truncate">
          {{ [guideBookPaper.publication_year, guideBookPaper.author].filter(Boolean).join(' · ') }}
        </p>
      </div>
      <subscribe-btn
        class="flex-shrink-0 ml-2"
        subscribe-type="GuideBookPaper"
        :subscribe-id="guideBookPaper.id"
        :large="false"
        followed-color="outdoor"
        :followed-icon="mdiBookshelf"
        :unfollowed-icon="mdiBookshelf"
        subscribe-label="actions.addToLibrary"
        unsubscribe-label="actions.removeFromLibrary"
      />
    </div>

    <!-- Cover and information -->
    <v-row class="mt-1">
      <v-col cols="5">
        <v-img
          :src="imageVariant(guideBookPaper.attachments.cover, { fit: 'scale-down', height: 720, width: 720 })"
          :alt="guideBookPaper.name"
          class="rounded-sm"
        />
      </v-col>
      <!-- The frame stretches to the cover height, the button sticks to the bottom -->
      <v-col cols="7" class="d-flex">
        <v-sheet class="border rounded pa-3 flex-grow-1 d-flex flex-column">
          <description-line
            :icon="mdiTerrain"
            :item-title="$t('models.guideBookPaper.number_of_crags')"
            :item-value="`${guideBookPaper.crags_count}`"
          />
          <description-line
            class="mt-4"
            :icon="mdiLibrary"
            :item-title="$t('models.guideBookPaper.editor')"
            :item-value="guideBookPaper.editor"
          />
          <description-line
            class="mt-4"
            :icon="mdiBookOpenPageVariant"
            :item-title="$t('models.guideBookPaper.number_of_page')"
            :item-value="guideBookPaper.number_of_page"
          />
          <description-line
            class="mt-4"
            :icon="mdiBarcode"
            :item-title="$t('models.guideBookPaper.ean')"
            :item-value="guideBookPaper.ean"
          />

          <!-- Open the guide book -->
          <div class="text-right mt-auto pt-4">
            <v-btn
              :to="guideBookPaper.app_path"
              color="outdoor"
              variant="tonal"
            >
              {{ $t('actions.open') }}
              <v-icon end>
                {{ mdiArrowRight }}
              </v-icon>
            </v-btn>
          </div>
        </v-sheet>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mdiArrowRight, mdiBookshelf, mdiTerrain, mdiLibrary, mdiBookOpenPageVariant, mdiBarcode } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import DescriptionLine from '~/components/ui/DescriptionLine'
import SubscribeBtn from '~/components/forms/SubscribeBtn'

// Paper guide book preview content (?preview_dialog=guide_book_paper:<id>), displayed by PreviewDialog.
// Loads the guide book then emits `loaded` (or `error`) so that PreviewDialog removes its loading logo.
export default {
  name: 'GuideBookPaperPreview',
  components: {
    DescriptionLine,
    SubscribeBtn
  },
  mixins: [ImageVariantHelpers],

  props: {
    guideBookPaperId: {
      type: [String, Number],
      required: true
    }
  },

  emits: ['loaded', 'error'],

  setup () {
    return {
      mdiArrowRight,
      mdiBookshelf,
      mdiTerrain,
      mdiLibrary,
      mdiBookOpenPageVariant,
      mdiBarcode
    }
  },

  data () {
    return {
      guideBookPaper: null
    }
  },

  mounted () {
    this.getGuideBookPaper()
  },

  methods: {
    getGuideBookPaper () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/guide_book_papers/${this.guideBookPaperId}`)
        .then((resp) => {
          this.guideBookPaper = resp.data
          this.$emit('loaded')
        })
        .catch((err) => {
          this.$emit('error', err)
        })
    }
  }
}
</script>
