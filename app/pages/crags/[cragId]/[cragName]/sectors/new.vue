<template>
  <v-container v-if="crag">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('components.cragSector.newSector') }}
        </h2>
        <crag-sector-form
          :crag="crag"
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import CragSectorForm from '@/components/cragSectors/forms/CragSectorForm'
import { CragConcern, useCragConcern } from '@/concerns/CragConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragSectorForm },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter un secteur'
      },
      en: {
        metaTitle: 'Add sector'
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
