<template>
  <div>
    <h2 class="text-title-large font-weight-medium mb-4 mt-7">
      {{ $t('components.guideBookPaper.alternative.title') }} : {{ guideBookPaper.name }}
    </h2>

    <!-- Loading -->
    <div v-if="cragsPending">
      <v-skeleton-loader
        class="mx-auto"
        type="card-heading"
      />
      <v-row class="mt-2">
        <v-col cols="12" md="2">
          <v-skeleton-loader type="image" />
        </v-col>
        <v-col cols="12" md="2">
          <v-skeleton-loader type="image" />
        </v-col>
      </v-row>
    </div>

    <!-- Guides list -->
    <v-card
      v-for="(alternative, cragIndex) in crags"
      :key="`alternative-crag-${cragIndex}`"
      class="mb-4"
    >
      <v-card-title class="pt-3">
        <crag-small-card
          :crag="alternative.crag"
          small
          bordered
        />
      </v-card-title>
      <v-card-text>
        <v-row>
          <v-col
            v-if="alternative.guides.length === 0"
            cols="12"
          >
            <p class="text-disabled mb-4">
              {{ $t('components.guideBookPaper.alternative.notFound') }} <strong>{{ alternative.crag.name }}</strong>
            </p>
          </v-col>
          <v-col
            v-for="(guide, guideIndex) in alternative.guides"
            :key="`alternative-guide-${guideIndex}`"
            cols="12"
            md="4"
            lg="2"
          >
            <guide-book-paper-cover-card
              :guide-book-paper="guide"
              cover-height="100px"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { useApiResource } from '~/composables/useApiResource'
import CragSmallCard from '~/components/crags/CragSmallCard'
import GuideBookPaperCoverCard from '~/components/guideBookPapers/GuideBookPaperCoverCard'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

definePageMeta({ scrollToTop: true })

export default {
  components: { GuideBookPaperCoverCard, CragSmallCard },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  setup () {
    const { crags, cragsPending, cragsError, refreshCrags } = useApiResource('crags', params => `/public/guide_book_papers/${params.guideBookPaperId}/alternatives`, { initial: () => [] })
    return { crags, cragsPending, cragsError, refreshCrags }
  },

  data () {
    return {
      guideBookPaperMetaTitle: this.$t('meta.guideBookPapers.guideBookPaper.alternatives.title', { name: this.guideBookPaper?.name }),
      guideBookPaperMetaDescription: this.$t('meta.guideBookPapers.guideBookPaper.alternatives.description', { name: this.guideBookPaper?.name })
    }
  },

  head () {
    return {
      title: this.guideBookPaperMetaTitle,
      meta: [
        {
          name: 'description',
          content: this.guideBookPaperMetaDescription
        },
        {
          property: 'og:title',
          content: this.guideBookPaperMetaTitle
        },
        {
          property: 'og:description',
          content: this.guideBookPaperMetaDescription
        },
        {
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.guideBookPaper.app_path}/alternatives`
        }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.guideBookPaper.app_path, page: this.$route.path })
  }
}
</script>
