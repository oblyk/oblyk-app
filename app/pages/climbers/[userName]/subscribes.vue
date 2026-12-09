<template>
  <div class="mt-5">
    <spinner v-if="loadingSubscribes" />

    <div v-if="!loadingSubscribes">
      <v-row>
        <v-col
          v-for="(subscribe, index) in subscribes"
          :key="`subscribe-${index}`"
          cols="12"
          md="6"
          lg="4"
        >
          <gym-small-card
            v-if="subscribe.followable_type === 'Gym'"
            :gym="subscribe.followable_object"
            small
          />

          <crag-small-card
            v-if="subscribe.followable_type === 'Crag'"
            :crag="subscribe.followable_object"
            small
          />

          <guide-book-paper-small-card
            v-if="subscribe.followable_type === 'GuideBookPaper'"
            :guide-book-paper="subscribe.followable_object"
            small
          />

          <user-small-card
            v-if="subscribe.followable_type === 'User'"
            :user="subscribe.followable_object"
            small
          />
        </v-col>
      </v-row>

      <loading-more
        :get-function="getSubscribes"
        :no-more-data="noMoreDataToLoad"
        :loading-more="loadingMoreData"
      />
    </div>
  </div>
</template>

<script>
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymSmallCard from '~/components/gyms/GymSmallCard.vue'
import CragSmallCard from '~/components/crags/CragSmallCard.vue'
import Spinner from '~/components/layouts/Spiner.vue'
import GuideBookPaperSmallCard from '~/components/guideBookPapers/GuideBookPaperSmallCard.vue'
import UserSmallCard from '~/components/users/UserSmallCard.vue'
import LoadingMore from '~/components/layouts/LoadingMore.vue'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

definePageMeta({ scrollToTop: true })

export default {
  components: {
    LoadingMore,
    UserSmallCard,
    GuideBookPaperSmallCard,
    Spinner,
    CragSmallCard,
    GymSmallCard
  },
  mixins: [LoadingMoreHelpers],
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      loadingSubscribes: true,
      subscribes: []
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Abonnement de {name}',
        metaDescription: 'Voir les abonnements aux falaises, salles, et autre grimpeur·euse de {name}'
      },
      en: {
        metaTitle: 'Subscribe of {name}',
        metaDescription: 'View memberships to cliffs, gyms, and other climbers in {name}'
      }
    }
  },

  head () {
    return {
      title: this.userMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.userMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.userMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.userMetaDescription },
        { hid: 'og:url', property: 'og:url', content: this.userMetaUrl }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    userMetaTitle () {
      return this.$t('metaTitle', { name: (this.user || {}).first_name })
    },
    userMetaDescription () {
      return this.$t('metaDescription', { name: (this.user || {}).first_name })
    },
    userMetaUrl () {
      if (this.user) {
        return `${AppEnv.appUrl}${this.user.app_path}/subscribes`
      }
      return ''
    }
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.user.app_path, page: this.$route.path })
  },

  mounted () {
    this.getSubscribes()
  },

  methods: {
    getSubscribes () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get(`/users/${this.user.uuid}/subscribes`, {
          page: this.page
        })
        .then((resp) => {
          for (const subscribe of resp.data) {
            this.subscribes.push(subscribe)
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingSubscribes = false
          this.finallyMoreIsLoaded()
        })
    }
  }
}
</script>
