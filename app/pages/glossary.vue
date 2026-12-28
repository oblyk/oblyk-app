<template>
  <div>
    <page-header
      :title="$t('components.word.title')"
      back-to="/oblyk"
    />
    <v-container
      v-if="loadingGlossary"
      style="max-width: 700px;"
    >
      <v-skeleton-loader
        class="mx-auto mb-3"
        type="list-item-three-line"
      />
    </v-container>

    <v-container
      v-else
      style="max-width: 700px;"
    >
      <v-row>
        <v-col>

          <!-- Search -->
          <word-search-form />

          <!-- add new word -->
          <client-only>
            <div class="text-right">
              <v-btn
                v-if="$auth.loggedIn"
                variant="text"
                size="small"
                color="primary"
                to="/words/new"
              >
                {{ $t('components.word.addNew') }}
              </v-btn>
            </div>
          </client-only>

          <!-- Glossary list -->
          <div
            v-for="(word, wordIndex) in glossary"
            :key="`word-index-${wordIndex}`"
          >
            <div
              v-if="wordIndex === 0 || (glossary[wordIndex - 1].name.charAt(0).toUpperCase() !== word.name.charAt(0).toUpperCase())"
              class="mb-4"
            >
              <v-alert
                density="compact"
                variant="tonal"
                class="d-inline-block mb-0 mt-3"
              >
                {{ word.name.charAt(0).toUpperCase() }}
              </v-alert>
            </div>

            <word-card
              :word="word"
              class="mb-4"
            />
          </div>

          <loading-more
            :get-function="getGlossary"
            :loading-more="loadingMoreData"
            :no-more-data="noMoreDataToLoad"
            skeleton-type="list-item-three-line"
          />
        </v-col>
      </v-row>
    </v-container>
    <app-footer v-if="noMoreDataToLoad" />
  </div>
</template>

<script>
import { LoadingMoreHelpers } from '@/mixins/LoadingMoreHelpers'
import PageHeader from '~/components/layouts/PageHeader'
import WordCard from '@/components/words/WordCard'
import LoadingMore from '@/components/layouts/LoadingMore'
import AppFooter from '@/components/layouts/AppFooter'
import OblykApi from '~/services/oblyk-api/OblykApi'
import WordSearchForm from '~/components/words/forms/WordSearchForm.vue'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PageHeader, WordSearchForm, AppFooter, LoadingMore, WordCard },
  mixins: [LoadingMoreHelpers],

  data () {
    return {
      glossary: [],
      loadingGlossary: true,
      searching: false,
      words: []
    }
  },

  head () {
    return {
      title: this.$t('meta.glossary.title'),
      meta: [
        { name: 'description', content: this.$t('meta.glossary.description') },
        { property: 'og:title', content: this.$t('meta.glossary.title') },
        { property: 'og:description', content: this.$t('meta.glossary.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  mounted () {
    this.getGlossary()
  },

  methods: {
    getGlossary () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get('/public/words', { page: this.page })
        .then((resp) => {
          for (const word of resp.data) {
            this.glossary.push(word)
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'word')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingGlossary = false
          this.finallyMoreIsLoaded()
        })
    }
  }
}
</script>
