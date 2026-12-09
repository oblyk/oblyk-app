<template>
  <v-container>
    <spinner v-if="loadingContests && !gym" />
    <div v-if="!loadingContests && gym">
      <v-breadcrumbs :items="breadcrumbs" />
      <indoor-subscription-lock-alert
        feature="contest"
        :gym="gym"
      />
      <v-list
        v-if="contests.length > 0"
        class="mb-4"
      >
        <div
          v-for="(contest, contestIndex) in contests"
          :key="`contest-index-${contestIndex}`"
        >
          <p
            v-if="archiveSeparator(contest, contestIndex)"
            class="mt-4 pb-2 border-bottom pl-3 font-weight-bold mb-4"
          >
            <v-icon start>
              {{ mdiBookshelf }}
            </v-icon>
            Contests archivés
          </p>
          <contest-item-list
            :contest="contest"
            :public-path="false"
            :archived="contest.archived_at !== null"
          />
        </div>
      </v-list>
      <p
        v-else
        class="text-center text-disabled py-5 mb-4"
      >
        Aucun contest trouvé
      </p>
      <div class="text-right">
        <v-btn
          variant="text"
          target="_blank"
          href="https://oblyk.github.io/app-user-doc/docs/indoor/contest/"
        >
          {{ $t('common.documentation') }}
        </v-btn>
        <v-btn
          color="primary"
          elevation="0"
          :disabled="gym.plan === 'free'"
          :to="`${gym.app_paths.admin}/contests/new`"
        >
          <v-icon
            v-if="gym.plan === 'free'"
            start
          >
            {{ mdiLock }}
          </v-icon>
          Nouveau contest
          <v-icon
            v-if="gym.plan === 'free_trial'"
            end
          >
            {{ mdiArrowUpBoldHexagonOutline }}
          </v-icon>
        </v-btn>
      </div>
    </div>
  </v-container>
</template>

<script>
import { mdiBookshelf, mdiLock, mdiArrowUpBoldHexagonOutline } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import Spinner from '~/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ContestItemList from '~/components/contests/ContestItemList'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { IndoorSubscriptionLockAlert, ContestItemList, Spinner },
  mixins: [GymFetchConcern, GymRolesHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiBookshelf,
      mdiLock,
      mdiArrowUpBoldHexagonOutline
    }
  },

  data () {
    return {
      loadingContests: true,
      contests: []
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les contests'
      },
      en: {
        metaTitle: 'Contests'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.contests'),
          to: `${this.gym?.app_paths?.admin}/contests`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getGymContests()
  },

  methods: {
    getGymContests () {
      this.loadingContests = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/contests`)
        .then((resp) => {
          this.contests = []
          for (const contest of resp.data) {
            this.contests.push(contest)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'contest')
        })
        .finally(() => {
          this.loadingContests = false
        })
    },

    archiveSeparator (contest, contestIndex) {
      return (contestIndex === 0 && contest.archived_at !== null) || (contestIndex > 0 && contest.archived_at !== null && this.contests[contestIndex - 1].archived_at === null)
    }
  }
}
</script>
