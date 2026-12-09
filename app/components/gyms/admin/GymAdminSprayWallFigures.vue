<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title>
      <v-icon start>
        {{ oblykSprayWall }}
      </v-icon>
      Spray Walls
      <beta-chip class="ml-1" />
      <indoor-subscription-up-btn
        v-if="gym.plan !== 'full_package'"
        :gym="gym"
      />
    </v-card-title>
    <v-card-text class="text-center pt-5 pb-7 d-flex justify-space-around">
      <div>
        <p class="big-font-size font-weight-bold mb-4">
          {{ figures.unarchvied_spray_walls_count }}
        </p>
      </div>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        elevation="0"
        color="primary"
        :to="`${gym.app_paths.admin}/spray-walls`"
      >
        {{ $t('components.gymAdmin.sprayWalls') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { oblykSprayWall } from '~/assets/oblyk-icons'
import IndoorSubscriptionUpBtn from '~/components/indoorSubscription/IndoorSubscriptionUpBtn.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import BetaChip from '~/components/ui/BetaChip.vue'

export default {
  name: 'GymAdminSprayWallsFigures',
  components: { BetaChip, IndoorSubscriptionUpBtn },
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      oblykSprayWall
    }
  },

  data () {
    return {
      // Salle en offre gratuite : pas d'appel, rien à charger (même état au rendu serveur et côté client)
      loadingSprayWalls: this.gym.plan !== 'free',
      figures: []
    }
  },

  mounted () {
    if (this.gym.plan !== 'free') {
      this.getSprayWalls()
    }
  },

  methods: {
    getSprayWalls () {
      this.loadingSprayWalls = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/figures`, {
          figures: ['unarchvied_spray_walls_count']
        })
        .then((resp) => { this.figures = resp.data })
        .finally(() => {
          this.loadingSprayWalls = false
        })
    }
  }
}
</script>
