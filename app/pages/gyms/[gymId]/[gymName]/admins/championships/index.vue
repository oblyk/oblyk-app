<template>
  <v-container>
    <spinner v-if="loadingChampionships && !gym" />
    <div v-if="!loadingChampionships && gym">
      <v-breadcrumbs :items="breadcrumbs" />
      <indoor-subscription-lock-alert
        feature="championship"
        :gym="gym"
      />
      <v-list
        v-if="championships.length > 0"
        class="mb-4"
      >
        <div
          v-for="(championship, championshipIndex) in championships"
          :key="`championship-index-${championshipIndex}`"
        >
          <p
            v-if="archiveSeparator(championship, championshipIndex)"
            class="mt-4 pb-2 border-bottom pl-3 font-weight-bold mb-4"
          >
            <v-icon start>
              {{ mdiBookshelf }}
            </v-icon>
            Championnats archivés
          </p>
          <championship-item-list
            :championship="championship"
            :public-path="false"
            :archived="championship.archived_at !== null"
          />
        </div>
      </v-list>
      <p
        v-else
        class="text-center text-disabled py-5 mb-4"
      >
        Pas de championnat
      </p>
      <div class="text-right">
        <v-btn
          elevation="0"
          color="primary"
          :disabled="gym.plan === 'free'"
          :to="`${gym.app_paths.admin}/championships/new`"
        >
          <v-icon
            v-if="gym.plan === 'free'"
            start
          >
            {{ mdiLock }}
          </v-icon>
          Nouveau championnat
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
import { mdiBookshelf, mdiArrowUpBoldHexagonOutline, mdiLock } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import Spinner from '~/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ChampionshipItemList from '~/components/championships/ChampionshipItemList.vue'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { IndoorSubscriptionLockAlert, ChampionshipItemList, Spinner },
  mixins: [GymFetchConcern, GymRolesHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiLock,
      mdiBookshelf,
      mdiArrowUpBoldHexagonOutline
    }
  },

  data () {
    return {
      loadingChampionships: true,
      championships: []
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les championnats'
      },
      en: {
        metaTitle: 'Championships'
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
          title: this.$t('components.gymAdmin.championships'),
          to: `${this.gym?.app_paths?.admin}/championships`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getChampionships()
  },

  methods: {
    getChampionships () {
      this.loadingChampionships = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/championships`)
        .then((resp) => {
          this.championships = []
          for (const championship of resp.data) {
            this.championships.push(championship)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'championship')
        })
        .finally(() => {
          this.loadingChampionships = false
        })
    },

    archiveSeparator (championship, championshipIndex) {
      return (championshipIndex === 0 && championship.archived_at !== null) || (championshipIndex > 0 && championship.archived_at !== null && this.championships[championshipIndex - 1].archived_at === null)
    }
  }
}
</script>
