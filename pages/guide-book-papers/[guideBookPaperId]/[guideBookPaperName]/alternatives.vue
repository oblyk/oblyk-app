<template>
  <div>
    <h2 class="mb-4 mt-7">
      {{ $t('components.guideBookPaper.alternative.title') }} : {{ guideBookPaper.name }}
    </h2>

    <!-- Loading -->
    <div v-if="cragsPending">
      <v-skeleton-loader
        class="mx-auto"
        type="card-heading"
      />
      <div class="row mt-2">
        <div class="col-12 col-md-2">
          <v-skeleton-loader type="image" />
        </div>
        <div class="col-12 col-md-2">
          <v-skeleton-loader type="image" />
        </div>
      </div>
    </div>

    <!-- Guides list -->
    <div
      v-for="(alternative, cragIndex) in crags"
      :key="`alternative-crag-${cragIndex}`"
    >
      <crag-small-card
        :crag="alternative.crag"
        small
      />
      <div class="row mt-1 mb-10">
        <div
          v-if="alternative.guides.length === 0"
          class="col-12"
        >
          <p class="text--disabled">
            {{ $t('components.guideBookPaper.alternative.notFound') }} <strong>{{ alternative.crag.name }}</strong>
          </p>
        </div>
        <div
          v-for="(guide, guideIndex) in alternative.guides"
          :key="`alternative-guide-${guideIndex}`"
          class="col-12 col-md-4 col-lg-2"
        >
          <guide-book-paper-cover-card
            :guide-book-paper="guide"
            cover-height="100px"
          />
        </div>
      </div>
    </div>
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
    return useApiResource('crags', params => `/public/guide_book_papers/${params.guideBookPaperId}/alternatives`, { initial: () => [] })
  },

  data () {
    return {
      guideBookPaperMetaTitle: this.$t('metaTitle', { name: this.guideBookPaper?.name }),
      guideBookPaperMetaDescription: this.$t('metaDescription', { name: this.guideBookPaper?.name })
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Topos alternatifs à {name}',
        metaDescription: "Liste des autres topos d'escalades qui traitent des mêmes sites que le topo {name}"
      },
      en: {
        metaTitle: 'Alternative guides to {name}',
        metaDescription: 'List of other climbing guidebooks that deal with the same crags as the guidebook {name}'
      }
    }
  },

  head () {
    return {
      title: this.guideBookPaperMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.guideBookPaperMetaTitle
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:url',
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
