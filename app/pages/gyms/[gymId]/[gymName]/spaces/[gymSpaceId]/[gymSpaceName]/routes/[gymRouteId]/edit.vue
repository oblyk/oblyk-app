<template>
  <div>
    <spinner v-if="loadingGymRoute" />
    <div v-else>
      <page-header
        :title="$t('components.gymRoute.editRoute')"
        :back-to="gymRoute.gym_space_app_path"
      />
      <v-container>
        <gym-route-form
          :gym-sector="gymRoute.gym_sector"
          :gym-route="gymRoute"
          submit-methode="put"
        />
      </v-container>
    </div>
  </div>
</template>

<script>
import { GymRouteConcern } from '@/concerns/GymRouteConcern'
import Spinner from '@/components/layouts/Spiner'
import GymRouteForm from '@/components/gymRoutes/forms/GymRouteForm'
import PageHeader from '~/components/layouts/PageHeader.vue'

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, GymRouteForm, Spinner },
  mixins: [GymRouteConcern],

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.gymSpace.routes.gymRoute.edit.title')
    }
  }
}
</script>
