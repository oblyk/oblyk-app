<template>
  <div>
    <spinner v-if="loadingSubscribes" />

    <div v-if="!loadingSubscribes">
      <v-row>
        <v-col
          v-for="(subscribe, index) in subscribes"
          :key="`subscribe-${index}`"
          cols="12"
          sm="12"
          md="6"
          lg="3"
        >
          <user-small-card
            :user="subscribe.followable_object"
            :small="true"
          />
        </v-col>
      </v-row>

      <loading-more
        :get-function="getSubscribes"
        :no-more-data="noMoreDataToLoad"
        :loading-more="loadingMoreData"
      />

      <!-- No subscribes -->
      <p
        v-if="subscribes.length === 0"
        class="text-center text-disabled mt-5 mb-5"
      >
        {{ $t('components.user.subscribesEmpty', { name: user.first_name }) }}
      </p>
    </div>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import UserSmallCard from '~/components/users/UserSmallCard.vue'
import Spinner from '~/components/layouts/Spiner.vue'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import LoadingMore from '~/components/layouts/LoadingMore.vue'

definePageMeta({ middleware: ['auth'] })

export default {
  components: {
    LoadingMore,
    Spinner,
    UserSmallCard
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
        metaTitle: 'Mes abonnées'
      },
      en: {
        metaTitle: 'My followers'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  mounted () {
    this.getSubscribes()
  },

  methods: {
    getSubscribes () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/subscribes', { page: this.page })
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
