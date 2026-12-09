<template>
  <div>
    <v-container v-if="cragRoute">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.ascentCragRoute.new', { name: cragRoute.name }) }}
          </h2>
          <ascent-crag-route-form
            :crag-route="cragRoute"
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragRouteConcern, useCragRouteConcern } from '~/concerns/CragRouteConcern'
import AscentCragRouteForm from '~/components/ascentCragRoutes/forms/AscentCragRouteForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AscentCragRouteForm },
  mixins: [CragRouteConcern],

  setup () {
    return useCragRouteConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter à mon carnet'
      },
      en: {
        metaTitle: 'Add to my logbook'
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
