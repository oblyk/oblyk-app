<template>
  <div>
    <!-- Loading -->
    <div v-if="loadingGuides">
      <v-skeleton-loader
        class="mx-auto"
        type="list-item-avatar-two-line, list-item-avatar-two-line"
      />
    </div>

    <!-- Guides list -->
    <div v-if="!loadingGuides">
      <div
        v-for="(guide, index) in guides"
        :key="`guide-${index}`"
        class="guide-box mb-2"
      >
        <div v-if="guide.guide_type === 'GuideBookPaper'">
          <guide-book-paper-small-card :guide-book-paper="guide.guide" />
        </div>

        <div v-if="guide.guide_type === 'GuideBookWeb'">
          <guide-book-web-small-card :guide-book-web="guide.guide" />
        </div>

        <div v-if="guide.guide_type === 'GuideBookPdf'">
          <guide-book-pdf-small-card :guide-book-pdf="guide.guide" :delete-callback="getGuides" />
        </div>
      </div>

      <div
        v-if="limite && guides_count > 0 && limite < guides_count"
        class="text-center"
      >
        <v-btn
          :to="linkToMore"
          variant="text"
          size="small"
          color="primary"
        >
          {{ $t('actions.seeNumberMore', { number: guides_count - limite }) }}
        </v-btn>
      </div>

      <client-only>
        <p
          v-if="guides.length === 0 && $auth.loggedIn"
          class="text-center mt-10 mb-4"
        >
          {{ $t('components.crag.noGuide') }}<br>
          <add-guide-book-btn :crag="crag" />
        </p>
      </client-only>
    </div>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import GuideBookPaperSmallCard from '@/components/guideBookPapers/GuideBookPaperSmallCard'
import GuideBookWebSmallCard from '@/components/guideBookWebs/GuideBookWebSmallCard'
import GuideBookPdfSmallCard from '@/components/guideBookPdfs/GuideBookPdfSmallCard'
import AddGuideBookBtn from '@/components/crags/forms/AddGuideBookBtn'

export default {
  name: 'GuideList',
  components: {
    AddGuideBookBtn,
    GuideBookPdfSmallCard,
    GuideBookWebSmallCard,
    GuideBookPaperSmallCard
  },
  props: {
    crag: {
      type: Object,
      required: true
    },
    limite: {
      type: Number,
      default: null
    },
    linkToMore: {
      type: String,
      default: null
    }
  },

  data () {
    return {
      guides: [],
      loadingGuides: true,
      guides_count: 0
    }
  },

  mounted () {
    this.getGuides()
  },

  methods: {
    getGuides () {
      this.guides = []
      this.loadingGuides = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/guides`)
        .then((resp) => {
          this.guides_count = resp.data.length
          let loop = 0
          for (const guide of resp.data) {
            if (this.limite && this.limite === loop) { break }

            this.guides.push(guide)
            loop++
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'crag')
        })
        .finally(() => {
          this.loadingGuides = false
        })
    }
  }
}
</script>
