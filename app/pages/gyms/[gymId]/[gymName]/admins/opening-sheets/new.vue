<template>
  <div>
    <page-header :title="$t('meta.gyms.gym.admins.openingSheets.new.title')" />
    <v-container v-if="gym">
      <v-row class="justify-center">
        <v-col class="global-form-width">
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
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymOpeningSheetForm from '~/components/gymOpeningSheets/forms/GymOpeningSheetForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, IndoorSubscriptionLockAlert, GymOpeningSheetForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  data () {
    return {
      loadingTreeRoutes: true,
      treeRoutes: null
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.openingSheets.new.title')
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
