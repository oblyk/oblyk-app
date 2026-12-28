<template>
  <div>
    <page-header :title="$t('actions.defineThumbnail')" />
    <spinner v-if="loadingGymRoute" />

    <v-container v-if="!loadingGymRoute">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <p class="text-disabled mb-4">
            {{ $t('components.gymRoute.thumbnailPictureExplain') }}
          </p>
          <client-only>
            <gym-route-thumbnail-form
              :gym-route="gymRoute"
              :go-back-btn="false"
            />
          </client-only>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymRouteConcern } from '@/concerns/GymRouteConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '@/components/layouts/Spiner'
const GymRouteThumbnailForm = defineAsyncComponent(() => import('@/components/gymRoutes/forms/GymRouteThumbnailForm'))

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, GymRouteThumbnailForm, Spinner },
  mixins: [GymRouteConcern],

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.gymSpace.routes.gymRoute.thumbnail.title')
    }
  }
}
</script>
