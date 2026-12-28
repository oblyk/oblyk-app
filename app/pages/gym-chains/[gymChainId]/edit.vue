<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: gymChain?.name || '…' })"
      :back-to="gymChain?.app_path"
    />
    <v-container v-if="gymChain">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-chain-form :gym-chain="gymChain" submit-methode="put" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymChainConcern, useGymChainConcern } from '~/concerns/GymChainConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymChainForm from '~/components/gymChains/forms/GymChainForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GymChainForm },
  mixins: [GymChainConcern],

  setup () {
    return useGymChainConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.gymChain?.name })
    }
  }
}
</script>
