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
      {{ $t('components.myAscent.inMyLogbook') }}
    </p>
    <div
      v-for="(ascent, ascentIndex) in ascents"
      :key="`ascent-index-${ascentIndex}`"
      class="mb-2"
    >
      <ascent-gym-route-small-card
        :gym-route="gymRoute"
        :ascent-gym-route="ascent"
      />
    </div>
  </div>
</template>

<script>
import { mdiBookCheck } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import AscentGymRouteSmallCard from '@/components/ascentGymRoutes/AscentGymRouteSmallCard'
import { mapStores } from 'pinia'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'

export default {
  name: 'GymRouteAscent',
  components: { AscentGymRouteSmallCard },
  props: {
    gymRoute: {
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
      return this.ascentsPusherStore.gymRoutesAscents
    }
  },

  watch: {
    storeAscents: {
      handler () {
        const storeAscents = this.ascentsPusherStore.gymRoutesAscents
        if (storeAscents && storeAscents[this.gymRoute.id]) {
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
      if (!force && (!this.gymRoute.my_ascents || this.gymRoute.my_ascents.length === 0)) { return }

      this.loadingAscents = true
      new OblykApi(this.$axios, this.$auth)
        .get('/ascent_gym_routes', { gym_route_id: this.gymRoute.id })
        .then((resp) => {
          this.ascents = []
          for (const ascent of resp.data) {
            this.ascents.push(ascent)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'ascentGymRouteApi')
        })
        .then(() => {
          this.loadingAscents = false
        })
    }
  }
}
</script>
