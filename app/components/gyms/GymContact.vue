<template>
  <v-card class="full-height">
    <v-card-title>
      <v-icon start color="primary">
        {{ mdiMapMarkerCircle }}
      </v-icon>
      {{ $t('components.gym.contactAndLocalization') }}
    </v-card-title>
    <v-card-text>
      <v-list density="compact">
        <!-- Web site -->
        <v-list-item>
          <template #prepend>
            <v-icon>{{ mdiWeb }}</v-icon>
          </template>
            <v-list-item-title
              v-if="gym.web_site"
            >
              <a :href="gym.web_site">
                {{ gym.web_site }}
              </a>
            </v-list-item-title>
            <v-list-item-title
              v-else
              class="text-disabled font-italic"
            >
              {{ $t('common.noInformation') }}
            </v-list-item-title>
        </v-list-item>

        <!-- Address -->
        <v-list-item>
          <template #prepend>
            <v-icon>{{ mdiMap }}</v-icon>
          </template>
            <v-list-item-title class="text-wrap">
              <div class="pb-2">
                {{ gym.city }} <cite>({{ gym.country }})</cite><br>
                <small>
                  {{ gym.postal_code }}, {{ gym.address }}
                </small>
              </div>
              <v-btn
                size="small"
                color="primary"
                elevation="0"
                :to="`/maps/gyms?lat=${gym.latitude}&lng=${gym.longitude}&gym_id=${gym.id}`"
              >
                {{ $t('actions.seeOnTheMap') }}
              </v-btn>
            </v-list-item-title>
        </v-list-item>

        <!-- Phone number -->
        <v-list-item>
          <template #prepend>
            <v-icon>{{ mdiPhone }}</v-icon>
          </template>
          <div @click="showPhoneNumber = true">
            <v-list-item-title v-if="gym.phone_number">
              <span v-if="showPhoneNumber">
                {{ gym.phone_number }}
              </span>
              <v-btn
                v-else
                size="small"
                color="primary"
                elevation="0"
              >
                {{ $t('components.gym.seePhoneNumber') }}
              </v-btn>
            </v-list-item-title>
            <v-list-item-title
              v-else
              class="text-disabled font-italic"
            >
              {{ $t('common.noInformation') }}
            </v-list-item-title>
          </div>
        </v-list-item>

        <!-- Email -->
        <v-list-item>
          <template #prepend>
            <v-icon>{{ mdiEmail }}</v-icon>
          </template>
          <div @click="showEmail = true">
            <v-list-item-title v-if="gym.email">
              <span v-if="showEmail">
                {{ gym.email }}
              </span>
              <v-btn
                v-else
                size="small"
                color="primary"
                elevation="0"
              >
                {{ $t('components.gym.seeEmail') }}
              </v-btn>
            </v-list-item-title>
            <v-list-item-title
              v-else
              class="text-disabled font-italic"
            >
              {{ $t('common.noInformation') }}
            </v-list-item-title>
          </div>
        </v-list-item>
      </v-list>
    </v-card-text>
    <!-- Chain -->
    <div
      v-if="gymChains.length > 0"
    >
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
          :to="`${gymChain.app_path}?back_to=${gym.app_path}`"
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
