<template>
  <v-container v-if="contest">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.uploadIllustration') }}
        </h2>
        <contest-banner-form
          :contest="contest"
          upload-type="banner"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ContestConcern, useContestConcern } from '~/concerns/ContestConcern'
import { ProtectedGymConcern } from '~/concerns/ProtectedGymConcern'
import ContestBannerForm from '~/components/contests/forms/ContestBannerForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { ContestBannerForm },
  mixins: [ContestConcern, ProtectedGymConcern],

  setup () {
    return useContestConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.contests.contest.banner.title')
    }
  }
}
</script>
