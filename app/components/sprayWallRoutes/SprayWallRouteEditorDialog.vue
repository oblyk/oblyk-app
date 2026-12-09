<template>
  <v-dialog
    v-model="dialog"
    max-width="500"
    :fullscreen="$vuetify.display.mobile"
  >
    <v-card class="d-flex flex-column">
      <v-card-title class="d-flex">
        <v-icon color="primary" start>
          {{ oblykSprayWall }}
        </v-icon>
        Mon Bloc
        <v-btn
          class="ml-auto"
          icon
          variant="text"
          @click="dialog = false"
        >
          <v-icon color="primary">
            {{ mdiClose }}
          </v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <spray-wall-route-form
          ref="sprayWallRouteForm"
          :spray-wall="sprayWall"
          :gym="gym"
          :spray-wall-route-holds="sprayWallRouteHolds"
          :spray-wall-route="sprayWallRoute"
          :spray-wall-route-parent="sprayWallRouteParent"
          :saving-callback="savingCallback"
          :submit-methode="sprayWallRoute?.id ? 'put' : 'post'"
        />
      </v-card-text>
      <v-sheet
        class="pa-4 mt-auto d-flex"
        :class="$vuetify.display.mobile ? 'border-top' : null"
        style="position: sticky; bottom: 0"
      >
        <v-btn
          variant="text"
          @click.prevent="dialog = false"
        >
          {{ $t('actions.close') }}
        </v-btn>
        <v-btn
          :loading="saving"
          color="deep-purple-accent-3"
          class="ml-auto"
          elevation="0"
          @click="submit()"
        >
          {{ sprayWallRoute?.id ? $t('actions.edit') : $t('actions.add') }}
        </v-btn>
      </v-sheet>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiClose } from '@mdi/js'
import { oblykSprayWall } from '~/assets/oblyk-icons'
import SprayWallRouteForm from '~/components/sprayWallRoutes/forms/SprayWallRouteForm.vue'

export default {
  name: 'SprayWallRouteEditorDialog',
  components: { SprayWallRouteForm },
  props: {
    gym: {
      type: Object,
      required: true
    },
    sprayWall: {
      type: Object,
      required: true
    },
    sprayWallRouteHolds: {
      type: Array,
      default: null
    },
    sprayWallRoute: {
      type: Object,
      default: null
    },
    sprayWallRouteParent: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      oblykSprayWall,
      mdiClose
    }
  },

  data () {
    return {
      dialog: false,
      saving: false
    }
  },

  methods: {
    openDialog () {
      this.dialog = true
    },

    submit () {
      this.$refs.sprayWallRouteForm.submit()
    },

    savingCallback (saving) {
      this.saving = saving
    }
  }
}
</script>
