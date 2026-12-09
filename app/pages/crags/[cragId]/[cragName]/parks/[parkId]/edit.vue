<template>
  <v-container v-if="park">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.edit') }}
        </h2>
        <park-form
          :crag="park.crag"
          :park="park"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ParkConcern, useParkConcern } from '~/concerns/ParkConcern'
import ParkForm from '~/components/parks/forms/ParkForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { ParkForm },
  mixins: [ParkConcern],

  setup () {
    return useParkConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Modifier le parking'
      },
      en: {
        metaTitle: 'Edit park'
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
