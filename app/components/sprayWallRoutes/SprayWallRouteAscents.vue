<template>
  <div
    v-if="ascents.length > 0"
    class="mt-1"
  >
    <p class="font-weight-bold mb-1 mt-n2">
      <v-icon
        size="20"
        color="amber-darken-1"
        class="mr-1"
      >
        {{ mdiBookCheck }}
      </v-icon>
      {{ $t('components.myAscent.inMyLogBook') }}
    </p>
    <div
      v-for="(ascent, ascentIndex) in ascents"
      :key="`ascent-index-${ascentIndex}`"
      class="mb-2"
    >
      <ascent-spray-wall-route-small-card
        :spray-wall-route="sprayWallRoute"
        :ascent-spray-wall-route="ascent"
      />
    </div>
  </div>
</template>

<script>
import { mdiBookCheck } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import AscentSprayWallRouteSmallCard from '~/components/ascentSprayWallRoutes/AscentSprayWallRouteSmallCard'
import { mapStores } from 'pinia'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'

export default {
  name: 'SprayWallRouteAscent',
  components: { AscentSprayWallRouteSmallCard },
  props: {
    sprayWallRoute: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiBookCheck
    }
  },

  data () {
    return {
      loadingAscents: true,
      ascents: []
    }
  },

  computed: {
    ...mapStores(useAscentsPusherStore),

    storeAscents () {
      return this.ascentsPusherStore.sprayWallRoutesAscents
    }
  },

  watch: {
    storeAscents: {
      handler () {
        const storeAscents = this.ascentsPusherStore.sprayWallRoutesAscents
        if (storeAscents && storeAscents[this.sprayWallRoute.id]) {
          this.getAscents(true)
        }
      },
      deep: true
    }
  },

  mounted () {
    this.getAscents()
  },

  methods: {
    getAscents (force = false) {
      if (!force && (!this.sprayWallRoute.my_ascents || this.sprayWallRoute.my_ascents.length === 0)) { return }

      this.loadingAscents = true
      new OblykApi(this.$axios, this.$auth)
        .get('/ascent_spray_wall_routes', { spray_wall_route_id: this.sprayWallRoute.id })
        .then((resp) => {
          this.ascents = resp.data
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'ascentSprayWallRoute')
        })
        .then(() => {
          this.loadingAscents = false
        })
    }
  }
}
</script>
