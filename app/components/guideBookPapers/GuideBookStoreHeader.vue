<template>
  <v-card class="mt-4">
    <v-card-title class="d-none d-md-block">
      <h2>
        {{ $t('components.layout.appDrawer.user.guideBooks') }}
      </h2>
    </v-card-title>
    <v-card-text>
      <v-row>
        <v-col cols="6" md="4" lg="3">
          <description-line
            :icon="mdiBookMultiple"
            :item-title="$t('components.guideBookPaper.figures.numberOfGuides')"
            :item-value="figures.guide_book_count || '...'"
            :item-suffix="$t('components.guideBookPaper.figures.guides')"
          />
        </v-col>
        <v-col cols="6" md="4" lg="3">
          <description-line
            :icon="mdiBookOpenPageVariantOutline"
            :item-title="$t('components.guideBookPaper.figures.pages')"
            :item-value="figures.pages_count || '...'"
            :item-suffix="$t('components.guideBookPaper.figures.pages')"
          />
        </v-col>
        <v-col cols="6" md="4" lg="3">
          <description-line
            :icon="mdiCurrencyEur"
            :item-title="$t('components.guideBookPaper.figures.value')"
            :item-value="figures.sum_price || '...'"
            item-suffix="€"
          />
        </v-col>
        <v-col cols="6" md="4" lg="3">
          <description-line
            :icon="mdiWeight"
            :item-title="$t('components.guideBookPaper.figures.weight')"
            :item-value="figures.sum_weight || '...'"
            item-suffix="kg"
          />
        </v-col>
        <v-col cols="6" md="4" lg="3">
          <description-line
            :icon="mdiTerrain"
            :item-title="$t('components.guideBookPaper.figures.cragsCount')"
            :item-value="figures.crags_count || '...'"
            :item-suffix="$t('components.guideBookPaper.figures.cragsCovered')"
          />
        </v-col>
        <v-col cols="6" md="4" lg="3">
          <description-line
            :icon="mdiSourceBranch"
            :item-title="$t('components.guideBookPaper.figures.routesCount')"
            :item-value="figures.routes_count || '...'"
            :item-suffix="$t('components.guideBookPaper.figures.routes')"
          />
        </v-col>
        <v-col
          v-if="suggestGuides.length > 0"
          cols="12"
          md="4"
          lg="3"
        >
          <p class="mb-1 font-weight-bold">
            <v-icon size="small" start>
              {{ mdiBookshelf }}
            </v-icon>
            {{ $t('components.guideBookPaper.figures.missingBook', { count: suggestGuides.length }, suggestGuides.length) }}
          </p>
          <div class="pl-7">
            <v-btn
              size="small"
              variant="outlined"
              to="/guide-book-papers/recommended"
            >
              {{ $t('components.guideBookPaper.figures.seeGuides') }}
            </v-btn>
          </div>
        </v-col>
        <v-col
          v-if="newGuides.length > 0"
          cols="12"
          md="4"
          lg="3"
        >
          <p class="mb-1 font-weight-bold">
            <v-icon size="small" start>
              {{ mdiBookshelf }}
            </v-icon>
            {{ $t('components.guideBookPaper.figures.newGuides') }}
          </p>
          <div class="pl-7">
            <v-btn
              size="small"
              variant="outlined"
              to="/guide-book-papers/new-versions"
            >
              {{ $t('components.guideBookPaper.figures.seeNewGuides', { count: newGuides.length }, newGuides.length) }}
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        variant="text"
        color="primary"
        to="/guide-book-papers/find"
      >
        <v-icon start>
          {{ mdiMapMarkerRadiusOutline }}
        </v-icon>
        {{ $t('components.guideBookPaper.findGuideBook') }}
      </v-btn>
      <v-btn
        variant="text"
        color="primary"
        to="/home/guide-books/add"
      >
        <v-icon start>
          {{ mdiBookPlus }}
        </v-icon>
        {{ $t('components.guideBookPaper.addGuideBook') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import {
  mdiBookMultiple,
  mdiBookOpenPageVariantOutline,
  mdiCurrencyEur,
  mdiWeight,
  mdiTerrain,
  mdiSourceBranch,
  mdiBookshelf,
  mdiMapMarkerRadiusOutline,
  mdiBookPlus
} from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import DescriptionLine from '@/components/ui/DescriptionLine'

export default {
  name: 'GuideBookStoreHeader',
  components: { DescriptionLine },
  props: {
    figures: {
      type: Object,
      default: null
    },
    currentUser: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiBookMultiple,
      mdiBookOpenPageVariantOutline,
      mdiCurrencyEur,
      mdiWeight,
      mdiTerrain,
      mdiSourceBranch,
      mdiBookshelf,
      mdiMapMarkerRadiusOutline,
      mdiBookPlus
    }
  },

  data () {
    return {
      suggestGuides: [],
      newGuides: []
    }
  },

  mounted () {
    this.getRecommendedGuides()
    this.newGuidesVersion()
  },

  methods: {
    getRecommendedGuides () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/ascents_without_guides')
        .then((resp) => {
          this.suggestGuides = resp.data
        })
    },

    newGuidesVersion () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/new_guide_books_version')
        .then((resp) => {
          this.newGuides = resp.data
        })
    }
  }
}
</script>
