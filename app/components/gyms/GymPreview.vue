<template>
  <div
    v-if="gym"
    class="gym-preview px-3"
  >
    <!-- Gym picture: a click shows it in full -->
    <v-img
      class="rounded gym-preview-picture"
      :class="{ '--expanded': pictureExpanded }"
      :height="pictureExpanded ? undefined : 250"
      :src="imageVariant(gym.attachments.banner, { fit: 'scale-down', width: 1080, height: 1080 })"
      :alt="gym.name"
      :cover="!pictureExpanded"
      @click="pictureExpanded = !pictureExpanded"
    >
      <div
        v-if="!pictureExpanded"
        class="gym-preview-picture-gradient v-theme--dark"
      />
      <v-btn
        v-if="!pictureExpanded"
        class="gym-preview-open-btn"
        :to="gym.app_path"
        theme="light"
        color="primary"
        elevation="0"
        @click.stop
      >
        {{ $t('actions.open') }}
        <v-icon end>
          {{ mdiArrowRight }}
        </v-icon>
      </v-btn>
    </v-img>

    <!-- Logo, name, address and follow button -->
    <div class="d-flex align-center mt-3">
      <v-avatar
        tile
        size="56"
        class="mr-3 rounded-sm flex-shrink-0"
      >
        <v-img
          :src="imageVariant(gym.attachments.logo, { fit: 'crop', width: 100, height: 100 })"
          :alt="`logo ${gym.name}`"
          cover
        />
      </v-avatar>
      <div class="flex-grow-1 overflow-hidden">
        <h2 class="text-headline-medium font-weight-bold">
          {{ gym.name }}
        </h2>
        <p class="text-medium-emphasis text-truncate">
          {{ [gym.address, gym.city, gym.country].filter(Boolean).join(', ') }}
        </p>
      </div>
      <subscribe-btn
        class="flex-shrink-0 ml-2"
        subscribe-type="Gym"
        unsubscribe-label="common.subscribed"
        :subscribe-id="gym.id"
        :large="false"
        incrementable
      />
    </div>

    <!-- Information -->
    <v-sheet class="border rounded pa-3 mt-4">
      <!-- Description -->
      <description-line
        :icon="mdiText"
        :item-title="$t('models.gym.description')"
      >
        <template #content>
          <markdown-text
            v-if="gym.description"
            :text="gym.description"
          />
          <span
            v-else
            class="text-disabled"
          >
            {{ $t('common.noInformation') }}
          </span>
        </template>
      </description-line>

      <!-- Climbing types -->
      <description-line
        class="mt-4"
        :icon="mdiTerrain"
        :item-title="$t('models.crag.climbing_types')"
      >
        <template #content>
          <div v-if="gym.climbing_types.length > 0">
            <v-chip
              v-for="climb in gym.climbing_types"
              :key="climb"
              size="small"
              class="mr-1 mb-1"
            >
              {{ $t(`models.climbs.${climb}`) }}
            </v-chip>
          </div>
          <span
            v-else
            class="text-disabled"
          >
            {{ $t('common.noInformation') }}
          </span>
        </template>
      </description-line>

      <!-- Gym guide book, or take over the gym if nobody administers it -->
      <div
        v-if="gym.public_guide_book"
        class="text-center mt-4"
      >
        <v-btn
          color="indoor"
          elevation="0"
          variant="outlined"
          size="large"
          class="font-weight-black"
          :to="gym.app_paths.public_space"
        >
          <v-icon size="25" start class="mr-3">
            {{ mdiSourceBranch }}
          </v-icon>
          TOPO
        </v-btn>
      </div>
      <div
        v-else-if="!gym.administered"
        class="text-center mt-4"
      >
        <v-btn
          variant="outlined"
          :to="`${gym.app_path}/administration-request?back_to=${gym.app_path}`"
          color="indoor"
        >
          {{ $t('components.gym.IAmManager') }}
        </v-btn>
      </div>
    </v-sheet>
  </div>
</template>

<script>
import { mdiArrowRight, mdiText, mdiTerrain, mdiSourceBranch } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import DescriptionLine from '~/components/ui/DescriptionLine'
import SubscribeBtn from '~/components/forms/SubscribeBtn'

const MarkdownText = defineAsyncComponent(() => import('~/components/ui/MarkdownText'))

// Gym preview content (?preview_dialog=gym:<id>), displayed by PreviewDialog.
// Loads the gym then emits `loaded` (or `error`) so that PreviewDialog removes its loading logo.
export default {
  name: 'GymPreview',
  components: {
    DescriptionLine,
    SubscribeBtn,
    MarkdownText
  },
  mixins: [ImageVariantHelpers],

  props: {
    gymId: {
      type: [String, Number],
      required: true
    }
  },

  emits: ['loaded', 'error'],

  setup () {
    return {
      mdiArrowRight,
      mdiText,
      mdiTerrain,
      mdiSourceBranch
    }
  },

  data () {
    return {
      gym: null,
      pictureExpanded: false
    }
  },

  mounted () {
    this.getGym()
  },

  methods: {
    getGym () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gymId}`)
        .then((resp) => {
          this.gym = resp.data
          this.$emit('loaded')
        })
        .catch((err) => {
          this.$emit('error', err)
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.gym-preview {
  .gym-preview-picture {
    cursor: zoom-in;
    &.--expanded {
      cursor: zoom-out;
    }
  }
  .gym-preview-picture-gradient {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 80px;
    pointer-events: none;
    background: linear-gradient(to bottom, rgba(var(--v-theme-surface), 0.9), rgba(var(--v-theme-surface), 0));
  }
  .gym-preview-open-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    border: 2px solid #fff;
  }
}
</style>
