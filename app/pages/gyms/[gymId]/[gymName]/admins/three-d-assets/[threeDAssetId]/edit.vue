<template>
  <div>
    <page-header
      :title="$t('meta.gyms.gym.admins.threeDAssets.threeDAsset.edit.title')"
      :back-to="gym ? `${gym.app_paths.admin}/spaces/edit-three-d` : null"
    />
    <v-container v-if="gym">
      <v-row>
        <v-col cols="12" md="4">
          <v-alert v-if="threeDAsset && !threeDAsset.attachments.picture.attached">
            Pour prendre une capture de votre décoration, placer la au mieux dans le cadre si contre
            et cliquez sur le bouton d'appareille photo en bas à droite
          </v-alert>
          <gym-three-d-asset-form
            v-if="threeDAsset"
            :gym="gym"
            :gym-three-d-asset="threeDAsset"
            submit-methode="put"
          />
        </v-col>
        <v-col>
          <client-only>
            <div
              class="border rounded sheet-background-color"
              style="width: 100%; max-width: 500px; aspect-ratio: 1"
            >
              <gym-asset-three-d
                v-if="threeDAsset"
                :gym-three-d-asset="threeDAsset"
              />
            </div>
          </client-only>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymThreeDAssetForm from '~/components/gymThreeDAssets/forms/GymThreeDAssetForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
const GymAssetThreeD = defineAsyncComponent(() => import('~/components/gymThreeDAssets/GymAssetThreeD'))

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymAssetThreeD, GymThreeDAssetForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  data () {
    return {
      loadingAsset: true,
      threeDAsset: null
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.threeDAssets.threeDAsset.edit.title')
    }
  },

  mounted () {
    this.getThreeDAsset()
  },

  methods: {
    getThreeDAsset () {
      this.loadingAsset = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_three_d_assets/${this.$route.params.threeDAssetId}`)
        .then((resp) => {
          this.threeDAsset = resp.data
        })
        .finally(() => {
          this.loadingAsset = false
        })
    }
  }
}
</script>
