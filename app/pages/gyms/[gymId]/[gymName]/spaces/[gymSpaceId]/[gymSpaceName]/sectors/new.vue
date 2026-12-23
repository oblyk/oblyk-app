<template>
  <v-container v-if="gymSpace">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('components.gymSector.addNew') }}
        </h2>
        <p class="text-title-small mb-4" v-html="$t('components.gymSector.addNewExplain')" />
        <p class="text-title-small mb-8">
          {{ $t('common.seeDocumentation') }}
          <a
            href="https://oblyk.github.io/app-user-doc/docs/indoor/secteur/"
            target="_blank"
          >
            {{ $t('common.documentation') }}
          </a>
        </p>
        <gym-sector-form
          :gym-space="gymSpace"
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GymSpaceConcern, useGymSpaceConcern } from '@/concerns/GymSpaceConcern'
import GymSectorForm from '@/components/gymSectors/forms/GymSectorForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { GymSectorForm },
  mixins: [GymSpaceConcern],

  setup () {
    return useGymSpaceConcern()
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.gymSpace.sectors.new.title')
    }
  }
}
</script>
