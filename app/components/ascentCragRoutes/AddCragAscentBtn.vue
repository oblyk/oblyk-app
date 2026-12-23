<template>
  <v-dialog
    v-model="ascentModal"
    width="1000"
  >
    <template #activator="{ props }">
      <v-btn
        elevation="0"
        color="primary"
        v-bind="props"
      >
        <v-icon start>
          {{ mdiPlusBoxOutline }}
        </v-icon>
        {{ isRepetition ? $t('actions.addRepetition') : $t('actions.addInMyLogbook') }}
      </v-btn>
    </template>

    <v-card>
      <v-card-title>
        {{ $t('components.ascentCragRoute.new', { name: cragRoute.name }) }}
      </v-card-title>
      <v-card-text>
        <ascent-crag-route-form
          :crag-route="cragRoute"
          submit-methode="post"
          :repetition="isRepetition"
          :callback="successCallback"
        />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiPlusBoxOutline } from '@mdi/js'
import AscentCragRouteForm from '@/components/ascentCragRoutes/forms/AscentCragRouteForm'

export default {
  name: 'AddCragAscentBtn',
  components: { AscentCragRouteForm },
  props: {
    cragRoute: {
      type: Object,
      required: true
    },
    isRepetition: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiPlusBoxOutline
    }
  },

  data () {
    return {
      ascentModal: false
    }
  },

  methods: {
    successCallback () {
      this.$bus.emit('reloadAscentCragRoute')
      this.ascentModal = false
    }
  }
}
</script>
