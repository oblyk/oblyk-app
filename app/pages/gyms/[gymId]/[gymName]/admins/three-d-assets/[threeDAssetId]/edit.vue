<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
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
            style="height: 500px; width: 500px"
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
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymThreeDAssetForm from '~/components/gymThreeDAssets/forms/GymThreeDAssetForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
const GymAssetThreeD = defineAsyncComponent(() => import('~/components/gymThreeDAssets/GymAssetThreeD'))

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymAssetThreeD, GymThreeDAssetForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Éditer la décoration'
      },
      en: {
        metaTitle: 'Edit asset'
      }
    }
  },

  data () {
    return {
      loadingAsset: true,
      threeDAsset: null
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
          title: this.$t('components.gymAdmin.assets'),
          exact: true
        },
        {
          title: this.$t('actions.edit'),
          exact: true
        }
      ]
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
