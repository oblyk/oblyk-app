<template>
  <div>
    <spinner v-if="!gym" />
    <v-container v-else>
      <v-breadcrumbs :items="breadcrumbs" />
      <v-card v-if="gym.subscription_possibility === 'start_a_free_trial'">
        <v-card-title>
          Accéder au plein potentiel d'Oblyk pour les salles !
        </v-card-title>
        <v-card-subtitle>
          Passer au plan supérieur et débloquer tous les outils d'Oblyk en illimité
        </v-card-subtitle>
        <v-card-text>
          <p class="mb-2">
            <v-icon start color="deep-purple-accent-4">
              {{ mdiCheckAll }}
            </v-icon>
            Tous ce que vous pouvez faire actuellement, plus :
          </p>
          <indoor-subscription-benefits />
        </v-card-text>
        <v-card-actions>
          <v-btn
            elevation="0"
            color="deep-purple-accent-4"
            class="ml-auto"
            @click="paidModal = true"
          >
            <v-icon start>
              {{ mdiCreation }}
            </v-icon>
            {{ $t('actions.subscribeNow') }}
          </v-btn>
        </v-card-actions>
      </v-card>

      <div v-if="!loadingSubscription && subscriptions.length > 0">
        <h4 class="mb-2">
          Mon abonnement
          <v-btn
            size="small"
            icon
            variant="text"
            @click="getSubscriptions"
          >
            <v-icon size="small">
              {{ mdiRefresh }}
            </v-icon>
          </v-btn>
        </h4>
        <indoor-subscription-card
          v-for="(subscription, subscriptionIndex) in subscriptions"
          :key="`subscription-index-${subscriptionIndex}`"
          :indoor-subscription="subscription"
          :gym="gym"
        />
      </div>

      <div
        v-if="gym.subscription_possibility === 'resubscribe'"
        class="text-right mt-2"
      >
        <v-btn
          elevation="0"
          color="deep-purple-accent-4"
          @click="paidModal = true"
        >
          <v-icon start>
            {{ mdiCreation }}
          </v-icon>
          Me ré-abonner
        </v-btn>
      </div>

      <!-- Paid Modal -->
      <v-dialog
        v-model="paidModal"
        max-width="500"
      >
        <get-indoor-subscription-card
          :gym="gym"
          :close-callback="closePaidModal"
          :reload-subscriptions-callback="getSubscriptions"
        />
      </v-dialog>
    </v-container>
  </div>
</template>

<script>
import {
  mdiArrowUpBoldHexagonOutline,
  mdiCheckAll,
  mdiCreation,
  mdiCurrencyEurOff,
  mdiRefresh
} from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '~/components/layouts/Spiner'
import IndoorSubscriptionCard from '~/components/indoorSubscription/IndoorSubscriptionCard.vue'
import GetIndoorSubscriptionCard from '~/components/indoorSubscription/GetIndoorSubscriptionCard.vue'
import IndoorSubscriptionBenefits from '~/components/indoorSubscription/IndoorSubscriptionBenefits.vue'

definePageMeta({ orphanRoute: true })

export default {
  components: { IndoorSubscriptionBenefits, GetIndoorSubscriptionCard, IndoorSubscriptionCard, Spinner },
  mixins: [GymFetchConcern],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiCheckAll,
      mdiCreation,
      mdiRefresh
    }
  },

  data () {
    return {
      loadingSubscription: true,
      loadingGymBillingAccount: true,
      gymBillingAccount: null,
      subscriptions: [],
      paidModal: false,
      freeTrialModal: false,
      startFreeTrialLoading: false,
      freeTrialIsAvailable: false,

      planIcons: {
        free: mdiCurrencyEurOff,
        free_trial: mdiArrowUpBoldHexagonOutline,
        full_package: mdiCreation
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Mes abonnements'
      },
      en: {
        metaTitle: 'My subscriptions'
      }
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
          to: this.gym?.app_paths?.admin,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.subscriptions'),
          to: `${this.gym?.app_paths?.admin}/indoor-subscriptions`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getFigures()
    this.getSubscriptions()
  },

  methods: {
    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/indoor_subscriptions/figures`)
        .then((resp) => {
          this.freeTrialIsAvailable = resp.data.free_trial_is_available
        })
    },

    getSubscriptions () {
      this.loadingSubscription = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/indoor_subscriptions`)
        .then((resp) => {
          this.subscriptions = []
          for (const subscription of resp.data) {
            this.subscriptions.push(subscription)
          }
        })
        .finally(() => {
          this.loadingSubscription = false
        })
    },

    closePaidModal () {
      this.paidModal = false
    }
  }
}
</script>
