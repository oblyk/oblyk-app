<template>
  <div>
    <page-header
      :title="$t('actions.changeBanner')"
      :back-to="gymChain?.app_path"
    />
    <v-container v-if="gymChain">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-chain-image-form
            :gym-chain="gymChain"
            upload-type="banner"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymChainConcern, useGymChainConcern } from '~/concerns/GymChainConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymChainImageForm from '~/components/gymChains/forms/GymChainImageForm'

definePageMeta({ inBackStack: false, orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GymChainImageForm },
  mixins: [GymChainConcern],

  setup () {
    return useGymChainConcern()
  },

  head () {
    return {
      title: this.$t('meta.gymChains.gymChain.banner.title')
    }
  }
}
</script>
