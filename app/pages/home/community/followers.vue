<template>
  <div>
    <div
      v-if="!loadingWaitingFollowers && waitingFollowers.length > 0"
      class="mb-6"
    >
      <p>
        {{ $t('components.user.waitingFollowers', { count: waitingFollowers.length }, waitingFollowers.length) }}
      </p>
      <v-row>
        <v-col
          v-for="(waitingFollower, index) in waitingFollowers"
          :key="`waitingFollower-${index}`"
          cols="12"
          sm="12"
          md="6"
        >
          <user-accept-subscribes-card
            :user="waitingFollower"
            :callback="waitingCallback"
          />
        </v-col>
      </v-row>
    </div>

    <spinner v-if="loadingFollowers" />

    <div v-if="!loadingFollowers">
      <v-row>
        <v-col
          v-for="(follower, index) in followers"
          :key="`follower-${index}`"
          cols="12"
          sm="12"
          md="6"
          lg="3"
        >
          <user-small-card
            :small="true"
            :user="follower"
          />
        </v-col>
      </v-row>

      <loading-more
        :get-function="getSubscribes"
        :no-more-data="noMoreDataToLoad"
        :loading-more="loadingMoreData"
      />

      <!-- No followers -->
      <p
        v-if="followers.length === 0"
        class="text-center text-disabled mt-5 mb-5"
      >
        {{ $t('components.user.followersEmpty', { name: user.first_name }) }}
      </p>
    </div>
  </div>
</template>

<script>
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import UserSmallCard from '~/components/users/UserSmallCard.vue'
import Spinner from '~/components/layouts/Spiner.vue'
import LoadingMore from '~/components/layouts/LoadingMore.vue'
import UserAcceptSubscribesCard from '~/components/users/UserAcceptSubscribesCard.vue'

definePageMeta({ middleware: ['auth'] })

export default {
  components: {
    UserAcceptSubscribesCard,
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
      loadingFollowers: true,
      followers: [],

      loadingWaitingFollowers: true,
      waitingFollowers: []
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
    this.getWaitingSubscribes()
  },

  methods: {
    getSubscribes () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/followers', { page: this.page })
        .then((resp) => {
          for (const follower of resp.data) {
            this.followers.push(follower)
          }
          this.successLoadingMore(resp)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loadingFollowers = false
          this.finallyMoreIsLoaded()
        })
    },

    getWaitingSubscribes () {
      this.loadingWaitingFollowers = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/waiting_followers')
        .then((resp) => {
          this.waitingFollowers = resp.data
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
        })
        .finally(() => {
          this.loadingWaitingFollowers = false
        })
    },

    waitingCallback (change) {
      this.getWaitingSubscribes()
      if (change === 'accept') {
        this.loadingFollowers = true
        this.followers = []
        this.resetLoadMorePageNumber()
        this.getSubscribes()
      }
    }
  }
}
</script>
