<template>
  <v-dialog
    v-model="ascentModal"
    width="500"
    :fullscreen="$vuetify.display.mobile"
  >
    <template #activator="{ props }">
      <v-btn
        variant="tonal"
        color="indoor"
        v-bind="props"
      >
        <v-icon
          size="25"
          start
        >
          {{ mdiPlusBoxOutline }}
        </v-icon>
        {{ inMyLogBook ? $t('actions.addRepetition') : $t('actions.addInMyLogbook') }}
      </v-btn>
    </template>

    <v-card>
      <v-card-title class="pt-2 px-2">
        {{ $t('components.ascentGymRoute.new', { name: sprayWallRoute.name }) }}
      </v-card-title>
      <v-card-text class="px-2 pb-2">
        <ascent-spray-wall-route-form
          :key="`ascent-gym-route-form-key-${ascentSprayWallRouteFormKey}`"
          :spray-wall-route="sprayWallRoute"
          submit-methode="post"
          :callback="successCallback"
          :close-dialog-callback="closeDialog"
          :default-ascent-status="inMyLogBook ? 'repetition' : 'red_point'"
          :repetition="inMyLogBook"
        />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mdiPlusBoxOutline } from '@mdi/js'
import AscentSprayWallRouteForm from '~/components/ascentSprayWallRoutes/forms/AscentSprayWallRouteForm'
import { mapStores } from 'pinia'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'

export default {
  name: 'AddSprayWallRouteAscentBtn',
  components: { AscentSprayWallRouteForm },
  props: {
    sprayWallRoute: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPlusBoxOutline
    }
  },

  data () {
    return {
      ascentModal: false,
      inMyLogBook: false,
      ascentSprayWallRouteFormKey: 0,
      myAscents: this.sprayWallRoute?.my_ascents || []
    }
  },

  computed: {
    ...mapStores(useAscentsPusherStore),

    storeAscents () {
      return this.sprayWallRoute ? this.ascentsPusherStore.sprayWallRoutesAscents[this.sprayWallRoute.id] : null
    }
  },

  watch: {
    storeAscents (ascents) {
      if (ascents) {
        this.myAscents = ascents
        this.setInMyLogBook()
      }
    }
  },

  mounted () {
    this.setInMyLogBook()
  },

  methods: {
    successCallback () {
      this.ascentSprayWallRouteFormKey += 1
      this.ascentModal = false
    },

    closeDialog () {
      this.ascentModal = false
    },

    setInMyLogBook () {
      for (const ascent of this.myAscents || []) {
        if (ascent.spray_wall_route_id === this.sprayWallRoute.id && ascent.ascent_status !== 'project') {
          this.inMyLogBook = true
          return
        }
      }

      this.inMyLogBook = false
    }
  }
}
</script>
