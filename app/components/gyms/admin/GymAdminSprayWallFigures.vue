<template>
  <v-card class="full-height d-flex flex-column justify-space-between">
    <v-card-title class="d-flex align-center">
      <v-icon start size="md">
        {{ oblykSprayWall }}
      </v-icon>
      Spray Walls
      <beta-chip class="ml-1" />
      <indoor-subscription-up-btn
        v-if="gym.plan !== 'full_package'"
        :gym="gym"
      />
    </v-card-title>
    <v-card-text class="spray-walls-selector d-flex flex-column justify-center flex-grow-1 text-center pb-1">
      <!-- Loading -->
      <div
        v-if="loadingSprayWalls"
        class="text-no-wrap overflow-x-auto"
      >
        <div
          v-for="index in 3"
          :key="`spray-wall-skeleton-${index}`"
          class="spray-wall-block"
        >
          <gym-space-selector-skeleton-item />
        </div>
      </div>

      <!-- Spray walls -->
      <div
        v-else-if="sprayWalls.length > 0"
        class="text-no-wrap overflow-x-auto"
      >
        <nuxt-link
          v-for="(wall, sprayWallIndex) in sprayWalls"
          :key="`spray-wall-figures-${sprayWallIndex}`"
          :to="wall.admin_app_path"
          class="spray-wall-block text-center discrete-link"
        >
          <v-avatar
            size="70"
            class="spray-wall-avatar"
          >
            <v-img
              v-if="wall.attachments.picture.attached"
              :src="imageVariant(wall.attachments.picture, { fit: 'scale-down', height: 720, width: 720 })"
              height="62"
              width="62"
              cover
            />
            <v-icon
              v-else
              size="40"
            >
              {{ oblykSprayWall }}
            </v-icon>
          </v-avatar>
          <div class="text-truncate text-center">
            <v-chip
              v-if="wall.draft"
              color="amber"
              size="x-small"
              class="px-1"
              variant="flat"
            >
              B
            </v-chip>
            <small>
              {{ wall.name || 'Spray Wall' }}
            </small>
          </div>
        </nuxt-link>
      </div>

      <!-- No spray wall -->
      <p
        v-else
        class="text-disabled py-4"
      >
        {{ $t('components.gymAdmin.noSprayWall') }}
      </p>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        variant="outlined"
        :disabled="gym.plan === 'free'"
        :to="`${gym.app_paths.admin}/spray-walls/new`"
      >
        <v-icon>
          {{ mdiPlus }}
        </v-icon>
      </v-btn>
      <v-btn
        variant="tonal"
        color="indoor"
        :to="`${gym.app_paths.admin}/spray-walls`"
      >
        {{ $t('components.gymAdmin.sprayWalls') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mdiPlus } from '@mdi/js'
import { oblykSprayWall } from '~/assets/oblyk-icons'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import IndoorSubscriptionUpBtn from '~/components/indoorSubscription/IndoorSubscriptionUpBtn.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'
import BetaChip from '~/components/ui/BetaChip.vue'
import GymSpaceSelectorSkeletonItem from '~/components/gymSpaces/GymSpaceSelectorSkeletonItem.vue'

export default {
  name: 'GymAdminSprayWallsFigures',
  components: { BetaChip, IndoorSubscriptionUpBtn, GymSpaceSelectorSkeletonItem },
  mixins: [ImageVariantHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPlus,
      oblykSprayWall
    }
  },

  data () {
    return {
      // Free plan gym: no API call, nothing to load (same state on server and client rendering)
      loadingSprayWalls: this.gym.plan !== 'free',
      sprayWalls: []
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
        .get(`/gyms/${this.gym.id}/spray_walls`, { archived: false })
        .then((resp) => { this.sprayWalls = resp.data })
        .catch((err) => { this.$bus.emit('alertFromApiError', err, 'sprayWall') })
        .finally(() => {
          this.loadingSprayWalls = false
        })
    }
  }
}
</script>

<style scoped lang="scss">
.spray-walls-selector {
  .spray-wall-block {
    display: inline-block;
    width: 80px;
  }
  .spray-wall-avatar {
    border-style: solid;
    border-width: 4px;
    transition: background-color 0.3s, border-color 0.3s;
    &:hover {
      border-color: #651FFF !important;
    }
  }
}
.v-theme--light .spray-walls-selector .spray-wall-avatar {
  border-color: rgb(220, 220, 225);
  background-color: rgb(240, 240, 245);
}
.v-theme--dark .spray-walls-selector .spray-wall-avatar {
  border-color: rgb(57, 57, 57);
  background-color: rgb(37, 37, 37);
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
}
</style>
