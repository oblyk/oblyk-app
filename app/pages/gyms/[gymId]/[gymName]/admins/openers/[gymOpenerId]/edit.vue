<template>
  <div>
    <page-header :title="$t('actions.editName', { name: gymOpener?.name || '…' })" />
    <spinner v-if="loadingGymOpener" />

    <v-container v-if="!loadingGymOpener">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-opener-form
            :gym="gym"
            :gym-opener="gymOpener"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymOpenerConcern } from '~/concerns/GymOpenerConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import GymOpenerForm from '~/components/gyms/forms/GymOpenerForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymOpenerForm, Spinner },
  mixins: [GymOpenerConcern],

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.openers.gymOpener.edit.title', { name: this.gymOpener?.name })
    }
  },

  computed: {
    gym () {
      return this.gymOpener?.gym
    }
  }
}
</script>
