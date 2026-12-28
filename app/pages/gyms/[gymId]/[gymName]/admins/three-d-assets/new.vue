<template>
  <div>
    <page-header
      :title="$t('actions.importAsset')"
      :back-to="gym ? `${gym.app_paths.admin}/spaces/edit-three-d` : null"
    />
    <v-container v-if="gym">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-three-d-asset-form
            :gym="gym"
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymThreeDAssetForm from '~/components/gymThreeDAssets/forms/GymThreeDAssetForm'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymThreeDAssetForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.threeDAssets.new.title')
    }
  }
}
</script>
