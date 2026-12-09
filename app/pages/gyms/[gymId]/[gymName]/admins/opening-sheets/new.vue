<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h3 class="mb-3 mt-2">
          Nouvelle fiche
        </h3>
        <p
          v-if="loadingTreeRoutes"
          class="text-center py-5 text-disabled mb-4"
        >
          {{ $t('common.loading') }}
        </p>
        <div v-else>
          <indoor-subscription-lock-alert
            v-if="gym.plan === 'free'"
            feature="openingSheet"
            :gym="gym"
          />
          <gym-opening-sheet-form
            v-else
            :gym="gym"
            :tree-routes="treeRoutes"
            submit-methode="post"
          />
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymOpeningSheetForm from '~/components/gymOpeningSheets/forms/GymOpeningSheetForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { IndoorSubscriptionLockAlert, GymOpeningSheetForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Créer une fiche d'ouverture"
      },
      en: {
        metaTitle: 'Create opening sheet'
      }
    }
  },

  data () {
    return {
      loadingTreeRoutes: true,
      treeRoutes: null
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
          title: this.$t('components.gymAdmin.openingSheet'),
          to: `${this.gym?.app_paths?.admin}/opening-sheets`,
          exact: true
        },
        {
          title: this.$t('actions.new'),
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getTreeRoutes()
  },

  methods: {
    getTreeRoutes () {
      this.loadingTreeRoutes = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_spaces/tree_sectors`)
        .then((resp) => {
          this.treeRoutes = resp.data
        })
        .finally(() => {
          this.loadingTreeRoutes = false
        })
    }
  }
}
</script>
