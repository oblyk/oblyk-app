<template>
  <v-dialog
    v-model="ascentModal"
    width="500"
  >
    <template #activator="{ on, attrs }">
      <v-btn
        small
        icon
        v-bind="attrs"
        v-on="on"
      >
        <v-icon small>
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

  data () {
    return {
      ascentModal: false,

      mdiPencil
    }
  },

  methods: {
    successCallback () {
      this.ascentModal = false
    }
  }
}
</script>
