<template>
  <v-sheet
    rounded
    class="pa-4 mt-2"
  >
    <v-alert
      v-if="contest.draft"
      variant="tonal"
      type="warning"
      class="mt-4"
    >
      {{ $t('components.contest.unPublish', { name: contest.gym.name }) }}
    </v-alert>
    <v-row>
      <v-col>
        <v-sheet class="rounded pa-4 back-app-color full-height">
          <client-only>
            <markdown-text
              v-if="contest.description"
              :text="contest.description"
            />
          </client-only>
        </v-sheet>
      </v-col>
      <v-col
        cols="12"
        md="6"
        lg="5"
      >
        <p class="font-weight-bold mb-1">
          <v-icon
            color="primary"
            class="vertical-align-middle mt-n1"
            size="small"
            start
          >
            {{ mdiInformationOutline }}
          </v-icon>
          {{ $t('common.inBrief') }}
        </p>
        <div class="border pa-2 rounded-sm">
          <p
            v-if="contest.total_capacity"
            class="mb-1"
            v-html="$t('components.contest.remainingPlaces', { count: contest.remaining_places }, contest.remaining_places)"
          />
          <p v-if="contest.coming && !contest.ongoing">
            {{ $t('common.start') }} <strong class="font-weight-black text-headline-small">{{ dateFromNow(contest.start_date) }}</strong>
          </p>
          <p v-if="contest.ongoing">
            {{ $t('common.ongoing') }}
          </p>
          <p v-if="contest.finished">
            {{ $t('common.at') }} {{ humanizeDate(contest.start_date) }}
          </p>
        </div>
        <p class="font-weight-bold mb-1 mt-4">
          <v-icon
            color="primary"
            class="vertical-align-middle mt-n1"
            size="small"
            start
          >
            {{ mdiMapMarker }}
          </v-icon>
          {{ $t('components.contest.where') }}
        </p>
        <gym-small-card
          :gym="contest.gym"
          bordered
          small
        />
        <div
          v-if="contest.ffme_contest_id"
          class="border py-2 pl-4 d-flex rounded mt-2 align-center"
        >
          <div class="mr-3">
            <v-img
              :src="$vuetify.theme.current.dark ? '/images/vertical_series_white.png' : '/images/vertical_series_black.png'"
              width="85px"
            />
          </div>
          <div>
            Contest connecté aux Vertical Series de la FFME.
          </div>
        </div>
        <client-only>
          <div
            v-if="!token"
            class="text-center mt-4"
          >
            <div v-if="contest.authorise_public_subscription && contest.subscription_opened && (!contest.total_capacity || contest.remaining_places > 0)">
              <v-btn
                color="indoor"
                elevation="0"
                size="large"
                @click="subscribeDialog = true"
              >
                {{ $t('components.contest.registerNow') }}
              </v-btn>
            </div>
            <div
              v-if="contest.authentification_opened"
              class="mt-1"
            >
              <v-btn
                variant="text"
                @click="haveCodeDialog = true"
              >
                {{ $t('components.contest.alreadyRegistered') }}
              </v-btn>
            </div>
            <div
              v-if="!contest.subscription_opened && contest.coming"
              class="mt-1"
            >
              <p class="font-weight-bold">
                {{ $t('components.contest.notOpenYet') }}
              </p>
              <p class="mb-4">
                {{ $t('components.contest.comeBackOn', { date: humanizeDate(contest.subscription_start_date) }) }}
              </p>
            </div>

            <!-- Contest subscribe dialog -->
            <v-dialog
              v-model="subscribeDialog"
              width="650"
            >
              <div v-if="token">
                {{ token }}
              </div>
              <contest-subscribe-form
                v-else
                :contest="contest"
                :callback="successCallback"
                submit-methode="post"
              />
            </v-dialog>

            <!-- Authenticate with token dialog -->
            <v-dialog
              v-model="haveCodeDialog"
              width="500"
            >
              <v-card>
                <v-card-title class="d-flex align-center">
                  <div>
                    {{ $t('components.contest.iAmRegistered') }}
                  </div>
                  <v-spacer />
                  <v-btn
                    icon
                    flat
                    @click="haveCodeDialog = false"
                  >
                    <v-icon>
                      {{ mdiClose }}
                    </v-icon>
                  </v-btn>
                </v-card-title>
                <div class="px-5 pb-4">
                  <p class="mb-4" v-html="$t('components.contest.registeredPart1')" />
                  <p
                    v-if="authenticateFailed"
                    class="text-red mb-4"
                    v-html="$t('components.contest.registeredPart2')"
                  />
                  <v-form @submit.prevent="authenticate">
                    <v-text-field
                      v-model="authentificationToken"
                      label="Mon code d'authentification"
                      variant="outlined"
                      hide-details
                    />
                    <div class="text-right mt-2">
                      <v-btn
                        flat
                        color="indoor"
                        :loading="loadingAuthenticate"
                        @click.prevent="authenticate"
                      >
                        {{ $t('actions.authenticateMe') }}
                      </v-btn>
                    </div>
                  </v-form>
                </div>
              </v-card>
            </v-dialog>
          </div>
          <div v-if="token">
            <p
              id="token-explain"
              class="font-weight-bold mb-1 mt-4"
            >
              <v-icon
                color="primary"
                class="vertical-align-middle mt-n1"
                size="small"
                start
              >
                {{ mdiCheckboxMarkedOutline }}
              </v-icon>
              {{ $t('components.contest.youAreRegisteredAt', { name: contest.name }) }}
            </p>
            <div class="border rounded pa-3 pt-2">
              <p class="mb-4">
                {{ $t('components.contest.useTheCode') }}
              </p>
              <div
                class="border rounded pa-4 text-center d-flex align-center mb-3"
                style="font-size: 1.5em; background-color: rgba(98, 0, 234, 0.1)"
              >
                <div class="font-weight-bold">
                  {{ token }}
                </div>
                <div class="ml-auto">
                  <copy-btn :message="token" />
                </div>
              </div>
              <p class="text-disabled mb-4">
                {{ $t('components.contest.codeIsSaved') }}
              </p>

              <!-- MY VERTICAL SERIES -->
              <contest-my-vertical-series
                v-if="contestParticipant && contest.ffme_contest_id"
                :contest-participant="contestParticipant"
                :contest="contest"
                :update-participant-callback="updateParticipant"
                class="mb-4"
              />

              <div class="text-right">
                <v-btn
                  variant="outlined"
                  @click="resetToken"
                >
                  {{ $t('actions.otherRegistration') }}
                </v-btn>
              </div>
            </div>

            <div class="text-right mt-3">
              <v-btn
                v-if="token"
                elevation="0"
                color="indoor"
                block
                @click="goToMyContest()"
              >
                {{ $t('actions.entryResult') }}
              </v-btn>
            </div>
          </div>
        </client-only>
      </v-col>
    </v-row>
  </v-sheet>
</template>

<script>
import {
  mdiMapMarker,
  mdiCheckboxMarkedOutline,
  mdiInformationOutline,
  mdiCheckBold,
  mdiClose
} from '@mdi/js'
import { oblykFfmeVerticalSeries } from '~/assets/oblyk-icons'
import { DateHelpers } from '~/mixins/DateHelpers'
import MarkdownText from '~/components/ui/MarkdownText'
import GymSmallCard from '~/components/gyms/GymSmallCard'
import ContestSubscribeForm from '~/components/contests/forms/ContestSubscribeForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CopyBtn from '~/components/ui/CopyBtn'
import ContestMyVerticalSeries from '~/components/contests/ContestMyVerticalSeries'
import { mapStores } from 'pinia'
import { useContestTokenStore } from '~/stores/contestToken'

definePageMeta({ orphanRoute: true, layout: 'contest' })

export default {
  components: { ContestMyVerticalSeries, CopyBtn, ContestSubscribeForm, GymSmallCard, MarkdownText },
  mixins: [DateHelpers],

  props: {
    contest: {
      type: Object,
      required: true
    },
    updateToken: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiMapMarker,
      mdiCheckboxMarkedOutline,
      mdiInformationOutline,
      oblykFfmeVerticalSeries,
      mdiCheckBold,
      mdiClose
    }
  },

  data () {
    return {
      subscribeDialog: false,
      haveCodeDialog: false,
      authentificationToken: null,
      loadingAuthenticate: false,
      authenticateFailed: false,
      contestParticipant: null,
      myCompetSynchronisation: false
    }
  },

  computed: {
    ...mapStores(useContestTokenStore),

    /* The store is restored from localStorage after hydration, and the URL token is saved by the parent page
       in its mounted hook: both arrive after this page is created, so the token must stay reactive. */
    token () {
      return this.contestTokenStore.getContestToken(this.contest.id)
    }
  },

  watch: {
    token (token) {
      if (token) {
        this.getMyParticipant()
      } else {
        this.contestParticipant = null
      }
    }
  },

  mounted () {
    if (this.token) {
      this.getMyParticipant()
    }
  },

  methods: {
    successCallback (token, goToExplain = true) {
      this.updateToken(token)
      this.subscribeDialog = false
      this.contestTokenStore.setContestToken({ contestId: this.contest.id, token })
      if (goToExplain) {
        setTimeout(() => {
          const explainToken = document.querySelector('#token-explain')
          explainToken.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 500)
      }
    },

    resetToken () {
      this.contestTokenStore.resetToken(this.contest.id)
    },

    authenticate () {
      this.loadingAuthenticate = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_participants/${this.authentificationToken.replace('.', '-')}/participant`)
        .then((resp) => {
          this.successCallback(resp.data.token, false)
          this.haveCodeDialog = false
          this.authentificationToken = null
        })
        .catch(() => {
          this.authenticateFailed = true
        })
        .finally(() => {
          this.loadingAuthenticate = false
        })
    },

    goToMyContest () {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
      this.$router.push(`${this.contest.app_path}/my-contest`)
    },

    getMyParticipant () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_participants/${this.token.replace('.', '-')}/participant`)
        .then((resp) => {
          this.contestParticipant = resp.data
        })
    },

    updateParticipant (participant) {
      this.contestParticipant = participant
    }
  }
}
</script>
