<template>
  <div>
    <page-header
      :title="$t('components.layout.appDrawer.user.guideBooks')"
      back-to="/outdoor"
    />

    <spinner v-if="!currentUser" />

    <div v-else>
      <spinner v-if="loadingSubscribes" />

      <v-container v-if="!loadingSubscribes">
        <guide-book-store-header
          :figures="figures"
          :current-user="currentUser"
        />
        <v-row class="mt-3">
          <v-col cols="12" md="6">
            <v-text-field
              v-model="filtre"
              :label="$t('components.guideBookPaper.titleFilter')"
              hide-details
              placeholder="céüse, verdons, etc."
              outlined
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-checkbox
              v-model="showMissingInformation"
              class="mt-3"
              :label="$t('components.guideBookPaper.showMissingInformation')"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col
            v-for="(guideBook, index) in filteredGuideBooks"
            :key="`guide-book-${index}`"
            sm="6"
            md="4"
            lg="3"
          >
            <guide-book-paper-cover-card
              :show-missing-information="showMissingInformation"
              :guide-book-paper="guideBook"
            />
          </v-col>
        </v-row>
      </v-container>
    </div>
  </div>
</template>

<script>
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import { TextHelpers } from '~/mixins/TextHelpers'
import Spinner from '~/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GuideBookPaper from '~/models/GuideBookPaper'
import GuideBookPaperCoverCard from '~/components/guideBookPapers/GuideBookPaperCoverCard'
import GuideBookStoreHeader from '~/components/guideBookPapers/GuideBookStoreHeader'
import PageHeader from '~/components/layouts/PageHeader'

export default {
  components: { PageHeader, GuideBookStoreHeader, GuideBookPaperCoverCard, Spinner },
  mixins: [CurrentUserConcern, TextHelpers],
  middleware: ['auth'],

  data () {
    return {
      loadingSubscribes: true,
      subscribes: [],
      showMissingInformation: false,
      figures: {},
      filtre: ''
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Topothèque'
      },
      en: {
        metaTitle: 'Library'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  computed: {
    filteredGuideBooks () {
      const guideBooks = []
      for (const subscribe of this.subscribes) {
        const guideBook = this.recordObject(subscribe.followable_object)
        const guideName = this.removeAccented(guideBook.name.toLowerCase())
        const query = this.removeAccented(this.filtre.toLowerCase())
        if (this.filtre === '' || guideName.includes(query)) {
          guideBooks.push(guideBook)
        }
      }
      return guideBooks
    }
  },

  mounted () {
    this.getSubscribes()
    this.getLibraryFigures()
  },

  methods: {
    getSubscribes () {
      this.loadingSubscribes = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/library')
        .then((resp) => {
          this.subscribes = resp.data
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'user')
        })
        .finally(() => {
          this.loadingSubscribes = false
        })
    },

    getLibraryFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/library_figures')
        .then((resp) => {
          this.figures = resp.data
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'user')
        })
    },

    recordObject (data) {
      return new GuideBookPaper({ attributes: data })
    }
  }
}
</script>
