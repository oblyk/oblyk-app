<template>
  <div>
    <page-header
      :title="$t('components.guideBookPaper.newVersion.title')"
    />
    <v-container class="common-page-container">
      <div v-if="!loadingGuide">
        <div v-if="guides.length > 0">
          <v-row
            v-for="(version, index) in guides"
            :key="`guide-${index}`"
            class="mb-13"
          >
            <v-col
              cols="12"
            >
              <div v-html="$t('components.guideBookPaper.newVersion.new_version_explain', { old_name: version.old_version.name, year: version.new_version.publication_year }, { escapeParameter: true })" />
            </v-col>
            <v-col cols="6" md="4" lg="3">
              <guide-book-paper-cover-card
                :subscribe-btn="true"
                :guide-book-paper="version.old_version"
                :show-author="false"
                :show-year="true"
              />
            </v-col>
            <v-col cols="6" md="4" lg="3">
              <guide-book-paper-cover-card
                :subscribe-btn="true"
                :guide-book-paper="version.new_version"
                :show-author="false"
                :show-year="true"
              />
            </v-col>
          </v-row>
        </div>
      </div>
      <spinner v-if="loadingGuide" />
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { LoadingMoreHelpers } from '@/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookPaperCoverCard from '@/components/guideBookPapers/GuideBookPaperCoverCard'
import Spinner from '@/components/layouts/Spiner'
import AppFooter from '@/components/layouts/AppFooter'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, Spinner, GuideBookPaperCoverCard, AppFooter },
  mixins: [LoadingMoreHelpers],

  data () {
    return {
      guides: [],
      loadingGuide: true
    }
  },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.newVersions.title'),
      meta: [
        { name: 'description', content: this.$t('meta.guideBookPapers.newVersions.description') },
        { property: 'og:title', content: this.$t('meta.guideBookPapers.newVersions.title') },
        { property: 'og:description', content: this.$t('meta.guideBookPapers.newVersions.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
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
        .get('/current_users/new_guide_books_version')
        .then((resp) => {
          this.guides = []
          for (const version of resp.data) {
            this.guides.push({
              old_version: version.old_guide,
              new_version: version.new_guide
            })
          }
        })
        .finally(() => {
          this.loadingGuide = false
        })
    }
  }
}
</script>
