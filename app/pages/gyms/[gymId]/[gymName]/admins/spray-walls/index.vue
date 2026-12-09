<template>
  <v-container>
    <spinner v-if="!gym" />
    <div v-else>
      <v-breadcrumbs :items="breadcrumbs" />
      <indoor-subscription-lock-alert
        feature="sprayWall"
        :gym="gym"
      />
      <h1 class="mb-2">
        <v-icon start size="large" color="primary">
          {{ oblykSprayWall }}
        </v-icon>
        Spray Wall
        <beta-chip class="ml-1" />
      </h1>
      <v-btn
        variant="text"
        rounded
        :color="tab === 0 ? 'deep-purple-accent-2' : ''"
        :class="tab === 0 ? 'v-btn--active' : ''"
        @click="tab = 0"
      >
        Actif
      </v-btn>
      <v-btn
        variant="text"
        rounded
        :color="tab === 1 ? 'deep-purple-accent-2' : ''"
        :class="tab === 1 ? 'v-btn--active' : ''"
        @click="tab = 1"
      >
        Archivé
      </v-btn>
      <v-tabs-window
        v-model="tab"
        class="rounded mt-2"
      >
        <v-tabs-window-item class="back-app-color">
          <v-skeleton-loader
            v-if="loadingUnarchivedSprayWalls"
            type="list-item-avatar"
          />
          <div v-else-if="unArchivedSprayWalls.length > 0">
            <spray-wall-list-item
              v-for="(sprayWall, sprayWallIndex) in unArchivedSprayWalls"
              :key="`spray-wall-admin-${sprayWallIndex}`"
              :spray-wall="sprayWall"
              admin
              class="mb-2 sheet-background-color"
            />
          </div>
          <p
            v-else
            class="text-center text-disabled mb-4"
          >
            Vous n'avez pas encore de Spray Wall
          </p>
          <div class="text-center mt-4">
            <v-btn
              color="deep-purple-accent-3"
              elevation="0"
              :disabled="gym.plan === 'free'"
              :to="`${gym.app_paths.admin}/spray-walls/new`"
            >
              <v-icon start>
                {{ mdiPlus }}
              </v-icon>
              Créer un SprayWall
            </v-btn>
          </div>
        </v-tabs-window-item>
        <v-tabs-window-item class="back-app-color">
          <v-skeleton-loader
            v-if="loadingArchivedSprayWalls"
            type="list-item-avatar"
          />
          <div v-else-if="archivedSprayWalls.length > 0">
            <spray-wall-list-item
              v-for="(sprayWall, sprayWallIndex) in archivedSprayWalls"
              :key="`spray-wall-admin-${sprayWallIndex}`"
              :spray-wall="sprayWall"
              admin
              class="mb-2 sheet-background-color"
            />
          </div>
          <p
            v-else
            class="text-center text-disabled mb-4"
          >
            Vous n'avez pas encore de Spray Wall archivé
          </p>
        </v-tabs-window-item>
      </v-tabs-window>
    </div>
  </v-container>
</template>

<script>
import { mdiPlus, mdiPencil } from '@mdi/js'
import { oblykSprayWall, oblykAddHold } from '~/assets/oblyk-icons'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import Spinner from '~/components/layouts/Spiner'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import SprayWallListItem from '~/components/sprayWalls/SprayWallListItem.vue'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'
import BetaChip from '~/components/ui/BetaChip.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { BetaChip, IndoorSubscriptionLockAlert, SprayWallListItem, Spinner },
  mixins: [GymFetchConcern, ImageVariantHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiPencil,
      oblykSprayWall,
      oblykAddHold,
      mdiPlus
    }
  },

  data () {
    return {
      loadingUnarchivedSprayWalls: true,
      loadingArchivedSprayWalls: true,
      alreadyGetArchived: false,
      unArchivedSprayWalls: [],
      archivedSprayWalls: [],
      tab: 0
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Les Spray Walls'
      },
      en: {
        metaTitle: 'Spray Walls'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.sprayWalls'),
          to: `${this.gym?.app_paths?.admin}/spray-walls`,
          exact: true
        }
      ]
    }
  },

  watch: {
    tab () {
      if (this.tab === 1 && this.alreadyGetArchived === false) {
        this.getArchivedSprayWalls()
        this.alreadyGetArchived = true
      }
    }
  },

  mounted () {
    this.getUnarchivedSprayWalls()
  },

  methods: {
    getUnarchivedSprayWalls () {
      this.loadingUnarchivedSprayWalls = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/spray_walls`, { archived: false })
        .then((resp) => {
          this.unArchivedSprayWalls = resp.data
        })
        .finally(() => {
          this.loadingUnarchivedSprayWalls = false
        })
    },

    getArchivedSprayWalls () {
      this.loadingArchivedSprayWalls = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/spray_walls`, { archived: true })
        .then((resp) => {
          this.archivedSprayWalls = resp.data
        })
        .finally(() => {
          this.loadingArchivedSprayWalls = false
        })
    }
  }
}
</script>
