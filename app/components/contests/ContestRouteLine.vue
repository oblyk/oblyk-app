<template>
  <div class="border-top pa-1 pb-0 pl-2 d-flex align-center">
    <v-checkbox
      v-if="multipleSelection"
      v-model="selected"
      hide-details
      color="indoor"
      class="mt-0"
    />
    <div>
      <v-chip @click="openModal('routeNumber')">
        {{ route.number }}
      </v-chip>
    </div>
    <div class="flex-grow-1">
      <div class="d-flex  align-center">
        <v-avatar
          v-if="route.attachments.picture.attached"
          size="32"
          rounded
          class="flex-grow-0 ml-2"
          @click="pictureModal = true"
        >
          <v-img :src="imageVariant(route.attachments.picture, { fit: 'crop', height: 50, width: 50 })" cover />
        </v-avatar>
        <div
          v-if="showHighestHold"
          class="ml-2"
        >
          <v-chip @click="openModal('numberOfHolds')">
            {{ route.number_of_holds ? `${route.number_of_holds} prises` : 'Nombre de prise ?' }}
          </v-chip>
        </div>
        <div
          v-if="showFixedPoints"
          class="ml-2"
        >
          <v-chip @click="openModal('fixedPoints')">
            {{ route.fixed_points ? `${route.fixed_points} pts` : 'Points ?' }}
          </v-chip>
        </div>
        <div
          v-if="route.ranking_type === 'division_and_zone'"
          class="ml-2"
        >
          <v-chip @click="openModal()">
            <v-icon v-if="route.additional_zone" start>
              {{ mdiAlphaZBoxOutline }}
            </v-icon>
            {{ route.additional_zone ? 'À une zone' : 'Pas de zone' }}
          </v-chip>
        </div>
        <div
          v-if="route.name"
          class="ml-2"
          @click="openModal('routeName')"
        >
          <v-chip variant="outlined">
            {{ route.name }}
          </v-chip>
        </div>
        <div
          v-if="route.disabled_at !== null"
          class="text-red ml-3 align-self-center"
        >
          [exclue du contest]
        </div>
        <div v-if="route.contest_judges.length > 0">
          <v-icon
            v-for="(judge, judgeIndex) in route.contest_judges"
            :key="`judge-index-${judgeIndex}`"
            :title="judge.name"
            size="small"
            end
          >
            {{ mdiGavel }}
          </v-icon>
        </div>
        <v-spacer />
        <v-tooltip
          location="top"
          open-delay="500"
        >
          <template #activator="{ props }">
            <v-btn
              icon
              variant="text"
              v-bind="props"
              @click="addPictureModal = true"
            >
              <v-icon>
                {{ route.attachments.picture.attached ? mdiCameraFlip : mdiCameraPlus }}
              </v-icon>
            </v-btn>
          </template>
          <span v-text="route.attachments.picture.attached ? 'Changer la photo' : 'Ajouter une photo'" />
        </v-tooltip>
      </div>
      <div v-if="route.gym_route_id">
        <gym-route-simple-item
          v-if="route.gym_route_id"
          :gym-route="route.gym_route"
          class="ml-2"
        />
      </div>
    </div>
    <div>
      <v-menu>
        <template #activator="{ props }">
          <v-btn
            :loading="loadingAction"
            icon
            variant="text"
            v-bind="props"
          >
            <v-icon>
              {{ mdiDotsVertical }}
            </v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item
            @click="openModal()"
          >
            <template #prepend>
              <v-icon>
                {{ mdiPencil }}
              </v-icon>
            </template>
            <v-list-item-title>
              {{ $t('actions.edit') }}
            </v-list-item-title>
          </v-list-item>
          <v-list-item
            v-if="route.gym_route_id === null"
            @click="openRouteLink(route)"
          >
            <template #prepend>
              <v-icon>
                {{ mdiLinkVariant }}
              </v-icon>
            </template>
            <v-list-item-title>
              Lié à une ligne du topo
            </v-list-item-title>
          </v-list-item>
          <v-list-item @click="addPictureModal = true">
            <template #prepend>
              <v-icon>
                {{ route.attachments.picture.attached ? mdiCameraFlip : mdiCameraPlus }}
              </v-icon>
            </template>
            <v-list-item-title
            >
              <span v-text="route.attachments.picture.attached ? 'Changer la photo' : 'Ajouter une photo'" />
            </v-list-item-title>
          </v-list-item>
          <v-list-item
            v-if="route.disabled_at !== null"
            @click="activateRoute()"
          >
            <template #prepend>
              <v-icon>
                {{ mdiArrowUpBoldBoxOutline }}
              </v-icon>
            </template>
            <v-list-item-title>
              {{ $t('actions.reInclude') }}
            </v-list-item-title>
          </v-list-item>
          <v-divider />
          <v-list-item
            v-if="route.attachments.picture.attached"
            @click="deletePicture()"
          >
            <template #prepend>
              <v-icon>
                {{ mdiCameraOff }}
              </v-icon>
            </template>
            <v-list-item-title class="text-red">
              Supprimer la photo
            </v-list-item-title>
          </v-list-item>
          <v-list-item
            v-if="route.disabled_at === null"
            @click="deactivateRoute()"
          >
            <template #prepend>
              <v-icon>
                {{ mdiCloseBoxOutline }}
              </v-icon>
            </template>
            <v-list-item-title class="text-red">
              {{ $t('actions.exclude') }}
            </v-list-item-title>
          </v-list-item>
          <v-list-item
            v-if="route.gym_route_id !== null"
            @click="unliked"
          >
            <template #prepend>
              <v-icon>
                {{ mdiLinkVariantOff }}
              </v-icon>
            </template>
            <v-list-item-title class="text-red">
              Supprimer le lien avec le topo
            </v-list-item-title>
          </v-list-item>
          <v-list-item @click="deleteRoute()">
            <template #prepend>
              <v-icon>
                {{ mdiTrashCan }}
              </v-icon>
            </template>
            <v-list-item-title class="text-red">
              {{ $t('actions.delete') }}
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </div>

    <!-- Edit dialog -->
    <v-dialog
      v-model="editModal"
      width="600"
    >
      <v-card>
        <v-card-title>
          {{ $t('actions.edit') }} {{ route.number }}
        </v-card-title>
        <div class="pa-4">
          <contest-route-form
            ref="contestRouteForm"
            :contest="contest"
            :gym="contest.gym"
            :contest-route="route"
            :callback="getRoute"
            submit-methode="put"
          />
        </div>
      </v-card>
    </v-dialog>

    <!-- Add picture -->
    <v-dialog
      v-model="addPictureModal"
      width="600"
    >
      <v-card>
        <v-card-title class="d-flex align-center">
          <div>
            Ajouter une photo sur {{ route.number }}
          </div>
          <v-spacer />
          <v-btn
            icon
            variant="text"
            @click="addPictureModal = false"
          >
            <v-icon>
              {{ mdiClose }}
            </v-icon>
          </v-btn>
        </v-card-title>
        <div class="pa-4">
          <contest-route-picture-form
            :contest="contest"
            :contest-route="route"
            :callback="getRoute"
          />
        </div>
      </v-card>
    </v-dialog>

    <!-- Open picture -->
    <v-dialog
      v-model="pictureModal"
      width="700"
    >
      <v-img
        :src="imageVariant(route.attachments.picture, { fit: 'scale-down', height: 1080, width: 1080 })"
        :lazy-src="imageVariant(route.attachments.picture, { fit: 'crop', height: 50, width: 50 })"
        cover
      />
    </v-dialog>
  </div>
</template>

<script>
import {
  mdiDotsVertical,
  mdiPencil,
  mdiTrashCan,
  mdiCloseBoxOutline,
  mdiArrowUpBoldBoxOutline,
  mdiLinkVariant,
  mdiLinkVariantOff,
  mdiCameraPlus,
  mdiCameraFlip,
  mdiCameraOff,
  mdiAlphaZBoxOutline,
  mdiGavel,
  mdiClose
} from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ContestRouteForm from '~/components/contests/forms/ContestRouteForm'
import GymRouteSimpleItem from '~/components/gymRoutes/GymRouteItem'
import ContestRoutePictureForm from '~/components/contests/forms/ContestRoutePictureForm'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'ContestRouteLine',
  components: { ContestRoutePictureForm, GymRouteSimpleItem, ContestRouteForm },
  mixins: [ImageVariantHelpers],
  props: {
    modelValue: {
      type: Array,
      default: null
    },
    contest: {
      type: Object,
      required: true
    },
    contestStage: {
      type: Object,
      required: true
    },
    contestStageStep: {
      type: Object,
      required: true
    },
    contestRoute: {
      type: Object,
      required: true
    },
    getRouteGroup: {
      type: Function,
      required: true
    },
    openRouteLink: {
      type: Function,
      required: true
    },
    multipleSelection: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiDotsVertical,
      mdiPencil,
      mdiTrashCan,
      mdiCloseBoxOutline,
      mdiArrowUpBoldBoxOutline,
      mdiLinkVariant,
      mdiLinkVariantOff,
      mdiCameraPlus,
      mdiCameraFlip,
      mdiCameraOff,
      mdiAlphaZBoxOutline,
      mdiGavel,
      mdiClose
    }
  },

  data () {
    return {
      editModal: false,
      addPictureModal: false,
      pictureModal: false,
      loadingAction: false,
      route: { ...this.contestRoute },
      selected: this.modelValue.includes(this.contestRoute.id),
      selectedRoutes: this.modelValue
    }
  },

  computed: {
    showFixedPoints () {
      return ['fixed_points', 'point_relative_to_highest_hold'].includes(this.route.ranking_type)
    },

    showHighestHold () {
      return ['highest_hold', 'point_relative_to_highest_hold'].includes(this.route.ranking_type)
    }
  },

  watch: {
    contestRoute () {
      this.route = { ...this.contestRoute }
    },

    selected () {
      if (this.selected) {
        if (!this.modelValue.includes(this.contestRoute.id)) {
          this.selectedRoutes.push(this.contestRoute.id)
        }
      } else {
        this.selectedRoutes = this.selectedRoutes.filter(id => id !== this.contestRoute.id)
      }
      this.$emit('update:modelValue', this.selectedRoutes)
    },

    modelValue () {
      this.selectedRoutes = this.modelValue
      this.selected = this.modelValue.includes(this.contestRoute.id)
    }
  },

  methods: {
    getRoute () {
      this.loadingAction = true
      this.editModal = false
      this.addPictureModal = false
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_routes/${this.route.id}`)
        .then((resp) => {
          this.route = resp.data
        })
        .finally(() => {
          this.loadingAction = false
        })
    },

    deleteRoute () {
      if (confirm('Êtes-vous sûr de supprimer cette ligne ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_routes/${this.route.id}`)
          .then(() => {
            this.getRouteGroup()
          })
          .finally(() => {
            this.loadingAction = false
          })
      }
    },

    deletePicture () {
      if (confirm('Êtes-vous sûr de supprimer la photo ?')) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_routes/${this.route.id}/delete_picture`)
          .then(() => {
            this.getRouteGroup()
          })
          .finally(() => {
            this.loadingAction = false
          })
      }
    },

    deactivateRoute () {
      this.loadingAction = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_routes/${this.route.id}/disable`)
        .then(() => {
          this.getRoute()
        })
    },

    activateRoute () {
      this.loadingAction = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_routes/${this.route.id}/enable`)
        .then(() => {
          this.getRoute()
        })
    },

    unliked () {
      this.loadingAction = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.contest.gym_id}/contests/${this.contest.id}/contest_routes/${this.route.id}/unlinked`)
        .then(() => {
          this.getRoute()
        })
    },

    openModal (focusInput = null) {
      this.editModal = true
      if (focusInput) {
        setTimeout(() => {
          this.$refs.contestRouteForm.giveFocus(focusInput)
        }, 100)
      }
    }
  }
}
</script>
