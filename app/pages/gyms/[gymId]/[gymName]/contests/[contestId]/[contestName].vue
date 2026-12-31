<template>
  <div>
    <v-container class="common-page-container">
      <v-skeleton-loader
        v-if="!contest"
        class="mt-2"
        type="card-avatar"
      />
      <div v-else>
        <div v-if="readable">
          <v-img
            height="400px"
            max-height="400px"
            gradient="to bottom, rgba(0, 0, 0, 0) 60%, rgba(0, 0, 0, 0.8) 100%"
            :lazy-src="imageVariant(contest.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
            :src="imageVariant(contest.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
            :srcset="`
              ${imageVariant(contest.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })} 640w,
              ${imageVariant(contest.attachments.banner, { fit: 'scale-down', width: 1080, height: 1080 })} 960w,
              ${imageVariant(contest.attachments.banner, { fit: 'scale-down', width: 1920, height: 1920 })} 1200w`
            "
            class="rounded text-white"
            cover
          >
            <template #placeholder>
              <v-row
                class="fill-height align-center justify-center"
              >
                <v-progress-circular
                  indeterminate
                  color="grey-lighten-5"
                />
              </v-row>
            </template>
            <v-theme-provider theme="dark">
              <v-row
                class="fill-height py-4 align-end justify-center"
              >
                <div class="text-center">
                  <h1 class="mb-n1">
                    {{ contest.name }}
                  </h1>
                  <p
                    v-if="contest.start_date === contest.end_date"
                    class="text-body-large"
                  >
                    {{ humanizeDate(contest.start_date) }}
                  </p>
                  <p v-else class="mb-4">
                    {{ $t('common.from_2') }} {{ humanizeDate(contest.start_date) }} {{ $t('common.to_2') }} {{ humanizeDate(contest.end_date) }}
                  </p>
                </div>
              </v-row>
            </v-theme-provider>
          </v-img>
          <v-tabs
            inset
            color="indoor"
            grow
            class="mt-3"
          >
            <v-tab
              exact
              :to="contest.app_path"
              replace
            >
              <v-icon start>
                {{ mdiInformation }}
              </v-icon>
              <span class="d-none d-md-inline">
                {{ $t('components.contest.information') }}
              </span>
              <span class="d-md-none">
                {{ $t('components.contest.info') }}
              </span>
            </v-tab>
            <v-tab
              v-if="token"
              exact
              :to="`${contest.app_path}/my-contest`"
              replace
            >
              <v-icon start>
                {{ mdiHumanGreeting }}
              </v-icon>
              {{ $t('components.contest.myContest') }}
            </v-tab>
            <v-tab
              v-if="!contest.hide_results"
              exact
              :to="`${contest.app_path}/results`"
              replace
            >
              <v-icon start>
                {{ mdiPodium }}
              </v-icon>
              {{ $t('components.contest.results') }}
            </v-tab>
          </v-tabs>
          <nuxt-page
            :contest="contest"
            :update-token="updateToken"
          />
        </div>
        <div
          v-else
          class="text-center text-disabled mt-10"
        >
          {{ $t('components.contest.notPublic') }}
        </div>
      </div>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { mdiInformation, mdiHumanGreeting, mdiPodium } from '@mdi/js'
import { ContestConcern, useContestConcern } from '~/concerns/ContestConcern'
import { DateHelpers } from '~/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import AppFooter from '~/components/layouts/AppFooter'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { mapStores } from 'pinia'
import { useContestTokenStore } from '~/stores/contestToken'

definePageMeta({ orphanRoute: true, layout: 'contest' })

export default {
  components: { AppFooter },
  mixins: [ContestConcern, DateHelpers, ImageVariantHelpers],

  setup () {
    return {
      ...useContestConcern(),
      mdiInformation,
      mdiHumanGreeting,
      mdiPodium
    }
  },

  data () {
    return {
      token: null
    }
  },

  computed: {
    ...mapStores(useContestTokenStore),

    readable () {
      if (this.contest && !this.contest.draft) {
        return true
      } else if (this.contest && this.contest.draft) {
        return (this.$auth.loggedIn && this.$auth.user.administered_gyms.map(gym => gym.id).includes(this.contest.gym_id))
      } else {
        return false
      }
    }
  },

  watch: {
    'contestTokenStore.contestTokens': {
      handler () {
        this.token = this.contestTokenStore.getContestToken(this.$route.params.contestId)
      },
      deep: true
    }
  },

  mounted () {
    // The store is restored from localStorage after hydration: a token set before would be replaced by the saved one,
    // and would not be saved. Pinia does not notify the changes made in the same tick as the restoration: wait for the next.
    const nuxtApp = useNuxtApp()
    if (nuxtApp.isHydrating) {
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => { nextTick(() => this.initToken()) })
    } else {
      this.initToken()
    }
  },

  methods: {
    initToken () {
      const urlToken = new URLSearchParams(window.location.search).get('token')
      if (urlToken) {
        this.contestTokenStore.setContestToken({ contestId: this.$route.params.contestId, token: urlToken })
      }
      this.token = urlToken || this.contestTokenStore.getContestToken(this.$route.params.contestId)
      this.getParticipant()
    },

    getParticipant () {
      if (!this.token) {
        return false
      }
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/contests/${this.$route.params.contestId}/contest_participants/${this.token.replace('.', '-')}/participant`)
        .catch((err) => {
          // Any other failure (network, too many requests) says nothing about the token
          if (err.response?.status !== 404) { return }
          this.contestTokenStore.resetToken(this.$route.params.contestId)
        })
    },

    updateToken (token) {
      this.token = token
    }
  }
}
</script>
