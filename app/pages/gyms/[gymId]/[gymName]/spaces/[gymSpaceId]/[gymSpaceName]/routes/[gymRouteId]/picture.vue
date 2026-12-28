<template>
  <div>
    <page-header :title="$t('actions.addPicture')" />
    <spinner v-if="loadingGymRoute" />

    <v-container v-if="!loadingGymRoute">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <gym-route-picture-form
            :go-back-btn="false"
            :gym-route="gymRoute"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymRouteConcern } from '@/concerns/GymRouteConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '@/components/layouts/Spiner'
import GymRoutePictureForm from '@/components/gymRoutes/forms/GymRoutePictureForm'

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, GymRoutePictureForm, Spinner },
  mixins: [GymRouteConcern],

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.gymSpace.routes.gymRoute.picture.title')
    }
  }
}
</script>
