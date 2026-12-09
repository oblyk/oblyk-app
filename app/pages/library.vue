<template>
  <div>
    <page-header
      :title="$t('components.layout.appDrawer.guideBook.title')"
      back-to="/outdoor"
    />
    <v-container class="common-page-container">
      <h1 class="mb-10 mt-5 text-center">
        {{ $t('components.library.title') }}
      </h1>

      <p class="mb-10" v-html="$t('components.library.intro')" />

      <v-sheet
        v-if="!groupGuidesPending"
        rounded
        class="pa-5"
      >
        <v-select
          v-model="orderBy"
          variant="outlined"
          density="compact"
          hide-details
          :items="groupItems"
          item-title="text"
          item-value="value"
          :label="$t('components.library.orderBy')"
        />
      </v-sheet>

      <!-- Loading guide book -->
      <div v-if="groupGuidesPending || loading">
        <v-row>
          <v-col cols="12" md="6" lg="4">
            <v-skeleton-loader
              class="mx-auto"
              type="image, list-item-two-line"
            />
          </v-col>
          <v-col cols="12" md="6" lg="4">
            <v-skeleton-loader
              class="mx-auto"
              type="image, list-item-two-line"
            />
          </v-col>
          <v-col cols="12" md="6" lg="4">
            <v-skeleton-loader
              class="mx-auto"
              type="image, list-item-two-line"
            />
          </v-col>
        </v-row>
      </div>

      <div v-if="!loading">
        <v-row
          v-for="(group, index) in groupGuides"
          :key="`guides-group-${index}`"
          class="mt-0"
        >
          <v-sheet
            class="w-100 pa-3 mt-10 mb-3"
            rounded
          >
            <h3 class="border-bottom">
              {{ group.title }}
              <small class="font-weight-regular">
                {{ $t('components.library.guides', { count: group.guides.length }, group.guides.length) }}
              </small>
            </h3>
          </v-sheet>
          <v-col
            v-for="(guide, guideIndex) in group.guides"
            :key="`guide-book-${guideIndex}`"
            cols="12"
            md="6"
            lg="4"
          >
            <guide-book-paper-cover-card
              :guide-book-paper="guide"
            />
          </v-col>
        </v-row>
      </div>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { useApiResource } from '~/composables/useApiResource'
import AppFooter from '@/components/layouts/AppFooter'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GuideBookPaperCoverCard from '~/components/guideBookPapers/GuideBookPaperCoverCard'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: {
    PageHeader,
    GuideBookPaperCoverCard,
    AppFooter
  },

  setup () {
    return useApiResource('groupGuides', () => '/public/guide_book_papers/grouped', { query: { group: 'publication_year', direction: 'desc' }, initial: () => [] })
  },

  data () {
    return {
      loading: false,
      orderBy: 'publication_year',
      groupItems: [
        { text: this.$t('components.library.groupItems.year'), value: 'publication_year' },
        { text: this.$t('components.library.groupItems.alphabetic'), value: 'alphabetic' }
      ]
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Topos d'escalade",
        metaDescription: 'Les topos de France et du monde : infos, falaises, carte des sites'
      },
      en: {
        metaTitle: 'Climbing guides',
        metaDescription: 'Guides of France and the world: information, cliffs, map of sites'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription') },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle') },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  watch: {
    orderBy () {
      this.getGuideBook()
    }
  },

  methods: {
    getGuideBook () {
      const direction = this.orderBy === 'publication_year' ? 'desc' : 'asc'
      this.loading = true
      new OblykApi(this.$axios, this.$auth)
        .get('/public/guide_book_papers/grouped', { group: this.orderBy, direction })
        .then((resp) => {
          this.groupGuides = resp.data
        })
        .finally(() => {
          this.loading = false
        })
    }
  }
}
</script>
