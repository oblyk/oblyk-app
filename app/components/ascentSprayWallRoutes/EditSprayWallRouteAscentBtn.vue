<template>
  <v-dialog
    v-model="ascentModal"
    width="500"
  >
    <template #activator="{ props }">
      <v-btn
        size="small"
        icon
        variant="text"
        v-bind="props"
      >
        <v-icon size="small">
          {{ mdiPencil }}
        </v-icon>
      </v-btn>
    </template>

    <v-card>
      <v-card-title>
        {{ $t('components.ascentSprayWallRoute.edit') }}
      </v-card-title>
      <v-card-text>
        <ascent-spray-wall-route-form
          :spray-wall-route="sprayWallRoute"
          :ascent-spray-wall-route="ascentSprayWallRoute"
          submit-methode="put"
          :callback="successCallback"
        />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiPencil } from '@mdi/js'
import AscentSprayWallRouteForm from '~/components/ascentSprayWallRoutes/forms/AscentSprayWallRouteForm'

export default {
  name: 'EditSprayWallRouteAscentBtn',
  components: { AscentSprayWallRouteForm },
  props: {
    sprayWallRoute: {
      type: Object,
      required: true
    },
    ascentSprayWallRoute: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPencil
    }
  },

  data () {
    return {
      ascentModal: false
    }
  },

  methods: {
    successCallback () {
      this.ascentModal = false
    }
  }
}
</script>
