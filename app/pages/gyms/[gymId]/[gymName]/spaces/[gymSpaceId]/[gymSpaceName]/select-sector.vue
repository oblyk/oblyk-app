<template>
  <v-container v-if="gymSpace">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('components.gymSector.chooseSector') }}
        </h2>
        <v-card
          v-for="sector in gymSpace.gym_sectors"
          :key="sector.id"
          link
          :to="`${gymSpace.app_path}/sectors/${sector.id}/routes/new`"
          class="mb-4"
        >
          <v-card-title>
            <v-icon start>
              {{ mdiTextureBox }}
            </v-icon>
            {{ sector.name }}
          </v-card-title>
          <v-card-text>
            {{ sector.description }}
          </v-card-text>
        </v-card>

        <div
          v-if="gymAuthCan(gymSpace.gym, 'manage_space')"
          class="text-right"
        >
          <v-btn
            elevation="0"
            variant="outlined"
            color="primary"
            :to="`${gymSpace.app_path}/sectors/new?redirect_to=add-route`"
          >
            <v-icon start>
              {{ mdiPlus }}
            </v-icon>
            {{ $t('actions.newSector') }}
          </v-btn>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mdiTextureBox, mdiPlus } from '@mdi/js'
import { GymSpaceConcern, useGymSpaceConcern } from '@/concerns/GymSpaceConcern'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'

definePageMeta({ orphanRoute: true })

export default {
  mixins: [GymSpaceConcern, GymRolesHelpers],

  setup () {
    return {
      ...useGymSpaceConcern(),
      mdiTextureBox,
      mdiPlus
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Choisissez un secteur'
      },
      en: {
        metaTitle: 'Choose a sector'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>
