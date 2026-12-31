<template>
  <v-card class="full-height">
    <v-card-title>
      <v-icon start color="primary">
        {{ mdiMapMarkerCircle }}
      </v-icon>
      {{ $t('components.gym.contactAndLocalization') }}
    </v-card-title>
    <v-card-text>
      <div class="pl-1">
        <!-- Web site -->
        <div class="text-truncate d-flex align-center">
          <v-icon>{{ mdiWeb }}</v-icon>
          <div class="ml-3">
            <a v-if="gym.web_site" :href="safeUrl(gym.web_site)">
              {{ gym.web_site }}
            </a>
            <small v-else class="text-disabled">
              {{ $t('common.noInformation') }}
            </small>
          </div>
        </div>

        <!-- Address -->
        <div class="text-truncate d-flex align-center mt-2">
          <v-icon>{{ mdiMap }}</v-icon>
          <div class="ml-3">
            <p>
              {{ gym.city }} <cite>({{ gym.country }})</cite><br>
              <small>
                {{ gym.postal_code }}, {{ gym.address }}
              </small>
            </p>
            <v-btn
              size="small"
              color="indoor"
              variant="tonal"
              elevation="0"
              :to="`/maps/gyms?lat=${gym.latitude}&lng=${gym.longitude}&gym_id=${gym.id}`"
            >
              {{ $t('actions.seeOnTheMap') }}
            </v-btn>
          </div>
        </div>

        <!-- Phone number -->
        <div class="text-truncate d-flex align-center mt-2">
          <v-icon>{{ mdiPhone }}</v-icon>
          <div class="ml-3">
            <div v-if="gym.phone_number">
              <span v-if="showPhoneNumber">
                {{ gym.phone_number }}
              </span>
              <v-btn
                v-else
                size="small"
                color="indoor"
                variant="tonal"
              >
                {{ $t('components.gym.seePhoneNumber') }}
              </v-btn>
            </div>
            <small v-else class="text-disabled">
              {{ $t('common.noInformation') }}
            </small>
          </div>
        </div>

        <!-- Email -->
        <div class="text-truncate d-flex align-center mt-2">
          <v-icon>{{ mdiEmail }}</v-icon>
          <div class="ml-3">
            <div v-if="gym.email">
              <span v-if="showEmail">
                {{ gym.email }}
              </span>
              <v-btn
                v-else
                size="small"
                color="indoor"
                variant="tonal"
              >
                {{ $t('components.gym.seeEmail') }}
              </v-btn>
            </div>
            <small v-else class="text-disabled">
              {{ $t('common.noInformation') }}
            </small>
          </div>
        </div>
      </div>
    </v-card-text>

    <!-- Chain -->
    <div v-if="gymChains.length > 0" class="mt-4">
      <v-card-title class="pt-0 pb-2">
        <v-icon start>
          {{ mdiLinkBoxVariantOutline }}
        </v-icon>
        {{ $t('components.gymChain.title') }}
      </v-card-title>
      <div class="px-4">
        <v-chip
          v-for="(gymChain, gymChainIndex) in gymChains"
          :key="`gym-chain-index-${gymChainIndex}`"
          variant="outlined"
          link
          pill
          class="font-weight-bold"
          :to="gymChain.app_path"
        >
          <v-avatar
            v-if="gymChain.attachments.logo.attached"
            start
          >
            <v-img :src="imageVariant(gymChain.attachments.logo, { fit: 'scale-down', width: 40, height: 40, quality: 100 })" cover />
          </v-avatar>
          {{ gymChain.name }}
        </v-chip>
      </div>
    </div>
    <client-only>
      <div class="text-right px-4 pb-4">
        <v-menu
          v-if="userCanTouch()"
        >
          <template #activator="{ props }">
            <v-btn
              variant="outlined"
              v-bind="props"
            >
              <v-icon start>
                {{ mdiDotsVertical }}
              </v-icon>
              {{ $t('actions.edit') }}
            </v-btn>
          </template>
          <v-list>
            <v-list-item :to="`${gym.app_path}/edit`">
              <template #prepend>
                <v-icon>{{ mdiPencil }}</v-icon>
              </template>
              <v-list-item-title>
                {{ $t('actions.edit') }}
              </v-list-item-title>
            </v-list-item>
            <v-list-item :to="`${gym.app_path}/logo`">
              <template #prepend>
                <v-icon>{{ mdiAlphaLCircle }}</v-icon>
              </template>
              <v-list-item-title>
                {{ $t('actions.changeLogo') }}
              </v-list-item-title>
            </v-list-item>
            <v-list-item :to="`${gym.app_path}/banner`">
              <template #prepend>
                <v-icon>{{ mdiPanorama }}</v-icon>
              </template>
              <v-list-item-title>
                {{ $t('actions.changeBanner') }}
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </div>
    </client-only>
  </v-card>
</template>

<script>
import {
  mdiMap,
  mdiWeb,
  mdiPhone,
  mdiEmail,
  mdiMapMarkerCircle,
  mdiDotsVertical,
  mdiPanorama,
  mdiAlphaLCircle,
  mdiPencil,
  mdiLinkBoxVariantOutline
} from '@mdi/js'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { safeUrl } from '~/services/html/safeHtml'

export default {
  name: 'GymContact',
  mixins: [GymRolesHelpers, ImageVariantHelpers],
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      safeUrl,
      mdiMap,
      mdiWeb,
      mdiPhone,
      mdiEmail,
      mdiMapMarkerCircle,
      mdiDotsVertical,
      mdiPanorama,
      mdiAlphaLCircle,
      mdiPencil,
      mdiLinkBoxVariantOutline
    }
  },

  data () {
    return {
      showPhoneNumber: false,
      showEmail: false
    }
  },

  computed: {
    gymChains () {
      const chains = []
      for (const chain of this.gym.gym_chains) {
        if (chain.public_chain) {
          chains.push(chain)
        }
      }
      return chains
    }
  }
}
</script>
