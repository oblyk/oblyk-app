<template>
  <div>
    <v-container class="common-page-container">
      <h1 class="text-center mb-5">
        {{ $t('components.guideBookPaper.recommended.title') }}
      </h1>
      <div v-if="!loadingGuide">
        <div v-if="guides.length > 0">
          <p class="text-center mb-10">
            {{ $t('components.guideBookPaper.recommended.guidesFound', { count: guides.length }, guides.length) }}
            <cite>{{ $t('components.guideBookPaper.recommended.relationToAscents') }}</cite>
          </p>
          <v-row>
            <v-col
              v-for="(guide, index) in guides"
              :key="`guide-${index}-${guide.id}`"
              cols="12"
              md="6"
              lg="3"
            >
              <guide-book-paper-cover-card
                :subscribe-btn="true"
                :guide-book-paper="guide"
              />
            </v-col>
          </v-row>
        </div>
        <div v-if="guides.length === 0">
          <p class="mb-4">
            {{ $t('components.guideBookPaper.recommended.completYouAscent') }}
          </p>
        </div>
      </div>
      <spinner v-if="loadingGuide" />
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GuideBookPaperCoverCard from '~/components/guideBookPapers/GuideBookPaperCoverCard'
import Spinner from '~/components/layouts/Spiner'
import AppFooter from '~/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { Spinner, GuideBookPaperCoverCard, AppFooter },
  mixins: [LoadingMoreHelpers],

  data () {
    return {
      guides: [],
      loadingGuide: true
    }
  },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.recommended.title'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('meta.guideBookPapers.recommended.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.guideBookPapers.recommended.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.guideBookPapers.recommended.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/img/images/oblyk-og-image.jpg` }
      ]
    }
  },

  mounted () {
    this.getGuides()
  },

  methods: {
    getGuides () {
      this.loadingGuide = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/ascents_without_guides')
        .then((resp) => {
          this.guides.push(...resp.data)
        }).finally(() => {
          this.loadingGuide = false
        })
    }
  }
}
</script>
