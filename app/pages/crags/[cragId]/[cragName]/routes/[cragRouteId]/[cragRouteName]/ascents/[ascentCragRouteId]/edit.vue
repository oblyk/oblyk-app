<template>
  <div>
    <v-container v-if="cragRoute && ascentCragRoute">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.ascentCragRoute.edit', { name: cragRoute.name }) }}
          </h2>
          <ascent-crag-route-form
            :ascent-crag-route="ascentCragRoute"
            :crag-route="cragRoute"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragRouteConcern, useCragRouteConcern } from '~/concerns/CragRouteConcern'
import AscentCragRouteForm from '~/components/ascentCragRoutes/forms/AscentCragRouteForm'
import { AscentCragRouteConcern, useAscentCragRouteConcern } from '~/concerns/AscentCragRouteConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AscentCragRouteForm },
  mixins: [CragRouteConcern, AscentCragRouteConcern],

  setup () {
    return {
      ...useCragRouteConcern(),
      ...useAscentCragRouteConcern()
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Modifier ma croix'
      },
      en: {
        metaTitle: 'Edit my ascent'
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
