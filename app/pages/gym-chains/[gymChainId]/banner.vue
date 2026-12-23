<template>
  <v-container v-if="gymChain">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.changeBanner') }}
        </h2>
        <gym-chain-image-form
          :gym-chain="gymChain"
          upload-type="banner"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GymChainConcern, useGymChainConcern } from '~/concerns/GymChainConcern'
import GymChainImageForm from '~/components/gymChains/forms/GymChainImageForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GymChainImageForm },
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
