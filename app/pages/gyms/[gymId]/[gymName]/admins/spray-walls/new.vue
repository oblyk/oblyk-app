<template>
  <div>
    <page-header :title="$t('meta.gyms.gym.admins.sprayWalls.new.title')" />
    <v-container v-if="gym">
      <spray-wall-form
        :gym="gym"
        submit-methode="post"
        style="max-width: 600px"
        class="mx-auto"
      />
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import SprayWallForm from '~/components/sprayWalls/forms/SprayWallForm'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, SprayWallForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.sprayWalls.new.title')
    }
  }
}
</script>
