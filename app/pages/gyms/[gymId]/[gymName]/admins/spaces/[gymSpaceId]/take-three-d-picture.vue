<template>
  <v-container>
    <v-breadcrumbs :items="breadcrumbs" />
    <v-row v-if="gymSpace">
      <v-col cols="12" md="4">
        <v-btn
          block
          elevation="0"
          class="mb-3"
          variant="outlined"
          :to="`${gymSpace.gym.admin_app_path}/spaces/edit-three-d`"
        >
          <v-icon start>
            {{ mdiArrowLeft }}
          </v-icon>
          Retour à l'éditeur 3D
        </v-btn>
        <v-list-item class="border rounded mb-3 sheet-background-color">
          <template v-if="gymSpace.attachments.three_d_picture.attached" #prepend>
            <v-avatar>
              <v-img :src="imageVariant(gymSpace.attachments.three_d_picture, { fit: 'scale-down', height: 100, width: 100})" cover />
            </v-avatar>
          </template>
            <v-list-item-title>
              {{ gymSpace.name }}
            </v-list-item-title>
        </v-list-item>
        <v-alert>
          Placez l'espace au mieux dans le cadre ci-contre et cliquez sur le bouton d'appareil photo
          en bas à droite pour prendre la capture de votre espace.
        </v-alert>

        <p class="text-decoration-underline mb-1 mt-5">
          Prendre les captures des autres espaces
        </p>
        <v-list
          v-if="!loadingGymSpaces"
          rounded
        >
          <v-list-item
            v-for="(space, spaceIndex) in gymSpaces"
            :key="`space-index-${spaceIndex}`"
            :to="`${gymSpace.gym.admin_app_path}/spaces/${space.id}/take-three-d-picture`"
          >
            <template v-if="space.attachments.three_d_picture.attached" #prepend>
              <v-avatar>
                <v-img :src="imageVariant(space.attachments.three_d_picture, { fit: 'scale-down', height: 100, width: 100})" cover />
              </v-avatar>
            </template>
              <v-list-item-title>
                {{ space.name }}
              </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-col>
      <v-col>
        <client-only>
          <div
            class="border rounded sheet-background-color"
            style="height: 500px; width: 500px"
          >
            <gym-space-three-d-picture
              v-if="gymSpace"
              :gym-space="gymSpace"
              :capture-callback="reSetGymSpace"
            />
          </div>
        </client-only>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mdiArrowLeft } from '@mdi/js'
import { GymSpaceConcern, useGymSpaceConcern } from '~/concerns/GymSpaceConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
const GymSpaceThreeDPicture = defineAsyncComponent(() => import('~/components/gymSpaces/GymSpaceThreeDPicture'))

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymSpaceThreeDPicture },
  mixins: [GymSpaceConcern, ImageVariantHelpers],

  setup () {
    return {
      ...useGymSpaceConcern(),
      mdiArrowLeft
    }
  },

  data () {
    return {
      gymSpaces: [],
      loadingGymSpaces: true
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gymSpace?.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gymSpace?.gym?.admin_app_path}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.spaces'),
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
    this.getSpaces()
  },

  methods: {
    reSetGymSpace (gymSpace) {
      this.gymSpace = gymSpace
    },

    getSpaces () {
      this.loadingGymSpaces = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_spaces`)
        .then((resp) => {
          this.gymSpaces = []
          for (const space of resp.data) {
            this.gymSpaces.push(space)
          }
        })
        .finally(() => {
          this.loadingGymSpaces = false
        })
    }
  }
}
</script>
