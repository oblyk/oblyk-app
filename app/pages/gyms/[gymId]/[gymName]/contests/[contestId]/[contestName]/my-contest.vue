<template>
  <div>
    <v-skeleton-loader
      v-if="loadingParticipant"
      type="text"
    />
    <div v-else-if="participant">
      <v-sheet class="pa-4 rounded mt-2">
        <h3>{{ participant.first_name }} {{ participant.last_name }}</h3>
        <p class="text-title-small mb-4">
          {{ participant.wave ? `${participant.wave} |` : '' }}
          Catégorie : {{ participant.category }}
        </p>
      </v-sheet>

      <v-sheet
        v-for="(step, stepIndex) in participant.steps"
        :key="`step-index-${stepIndex}`"
        class="pa-4 rounded mt-2"
      >
        <contest-my-step
          :participant-token="token"
          :contest-step="step"
          :contest="contest"
        />
      </v-sheet>
    </div>
  </div>
</template>

<script>
import { mdiCheck, mdiClose } from '@mdi/js'
import { DateHelpers } from '~/mixins/DateHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ContestMyStep from '~/components/contests/ContestMyStep.vue'
import { mapStores } from 'pinia'
import { useContestTokenStore } from '~/stores/contestToken'

export default {
  components: { ContestMyStep },
  mixins: [DateHelpers],
  props: {
    contest: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiCheck,
      mdiClose
    }
  },

  data () {
    return {
      participant: null,
      loadingParticipant: true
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
        this.getParticipant()
      }
    }
  },

  mounted () {
    if (this.token) {
      this.getParticipant()
      return
    }
    /* During hydration the store is not yet restored from localStorage: wait for it (the persisted-state
       plugin restores it on this same hook, registered earlier, so it runs first). */
    const nuxtApp = useNuxtApp()
    if (nuxtApp.isHydrating) {
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => this.leaveIfNoToken())
    } else {
      this.leaveIfNoToken()
    }
  },

  methods: {
    leaveIfNoToken () {
      /* A URL token is saved in the store by the parent page, possibly after this check */
      if (!this.token && !this.$route.query.token) {
        this.$router.replace(this.contest.app_path)
      }
    },

    getParticipant () {
      this.loadingParticipant = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_participants/${this.token.replace('.', '-')}/participant`)
        .then((resp) => {
          this.participant = resp.data
        })
        .finally(() => {
          this.loadingParticipant = false
        })
    }
  }
}
</script>
