<template>
  <v-sheet class="pa-2" rounded>
    <v-btn
      :to="`${gymRoute.route_app_path}/edit`"
      variant="tonal"
      color="indoor"
      size="small"
    >
      <v-icon start>
        {{ mdiPencil }}
      </v-icon>
      {{ $t('actions.edit') }}
    </v-btn>

    <v-btn
      v-if="gymRoute.dismounted_at"
      variant="outlined"
      size="small"
      @click="mount()"
    >
      <v-icon start>
        {{ mdiForwardburger }}
      </v-icon>
      {{ $t('actions.takeUpRoute') }}
    </v-btn>

    <v-btn
      v-else
      variant="outlined"
      size="small"
      @click="dismount()"
    >
      <v-icon start>
        {{ mdiBackburger }}
      </v-icon>
      {{ $t('actions.dismountRoute') }}
    </v-btn>

    <div class="mt-1">
      <p class="font-weight-bold">
        <small>Publication</small>
      </p>
      <v-btn
        variant="outlined"
        size="small"
        @click="addToPublication"
      >
        <v-icon start>
          {{ oblykArdoisePlus }}
        </v-icon>
        {{ $t('actions.addToMyPublication') }}
      </v-btn>
    </div>

    <div class="mt-1">
      <p class="font-weight-bold">
        <small>Photo</small>
      </p>
      <v-btn
        :to="`${gymRoute.route_app_path}/picture`"
        variant="outlined"
      >
        <v-icon start size="small">
          {{ mdiCamera }}
        </v-icon>
        {{ gymRoute.gym_route_cover.attachments.picture.attached ? $t('actions.editPicture') : $t('actions.addPicture') }}
      </v-btn>

      <v-btn
        v-if="gymRoute.gym_route_cover.attachments.picture.attached"
        variant="outlined"
        @click="deletePicture()"
      >
        <v-icon start size="small">
          {{ mdiCameraOff }}
        </v-icon>
        {{ $t('actions.deletePicture') }}
      </v-btn>

      <v-btn
        v-if="gymRoute.gym_route_cover.attachments.picture.attached"
        :to="`${gymRoute.route_app_path}/thumbnail`"
        variant="outlined"
      >
        <v-icon start size="small">
          {{ mdiCrop }}
        </v-icon>
        {{ $t('actions.defineThumbnail') }}
      </v-btn>
    </div>

    <add-gym-routes-to-publication-modal
      ref="addGymRoutesToPublicationModal"
      :gym="gymRoute.gym"
      post-added-method="closeModal"
    />
  </v-sheet>
</template>

<script>
import { mdiPencil, mdiCamera, mdiCrop, mdiBackburger, mdiCameraOff, mdiForwardburger } from '@mdi/js'
import { oblykArdoisePlus } from '~/assets/oblyk-icons'
import OblykApi from '~/services/oblyk-api/OblykApi'
import AddGymRoutesToPublicationModal from '~/components/gymRoutes/AddGymRoutesToPublicationModal'

export default {
  name: 'GymRouteActionBtn',
  components: { AddGymRoutesToPublicationModal },
  props: {
    gymRoute: {
      type: Object,
      required: true
    },
    reloadRouteCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiPencil,
      mdiCamera,
      mdiCrop,
      mdiBackburger,
      mdiCameraOff,
      mdiForwardburger,
      oblykArdoisePlus
    }
  },

  methods: {
    dismount () {
      if (confirm(this.$t('common.areYouSurDismountedRoute'))) {
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.gymRoute.gym.id}/gym_routes/${this.gymRoute.id}/dismount`).then(() => {
            this.reloadRouteCallback()
            this.$bus.emit('reloadSpaceRoutes')
          }).catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'gymRoute')
          })
      }
    },

    mount () {
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.gymRoute.gym.id}/gym_routes/${this.gymRoute.id}/mount`).then(() => {
          this.reloadRouteCallback()
          this.$bus.emit('reloadSpaceRoutes')
        }).catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymRoute')
        })
    },

    deletePicture () {
      if (confirm(this.$t('common.areYouSurDeletePicture'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.gymRoute.gym.id}/gym_routes/${this.gymRoute.id}/delete_picture`).then(() => {
            this.reloadRouteCallback()
            this.$bus.emit('reloadSpaceRoutes')
          }).catch((err) => {
            this.$bus.emit('alertFromApiError', err, 'gymRoute')
          })
      }
    },

    addToPublication () {
      this.$refs.addGymRoutesToPublicationModal.openDialog([this.gymRoute.id])
    }
  }
}
</script>
