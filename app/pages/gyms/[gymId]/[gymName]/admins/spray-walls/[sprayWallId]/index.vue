<template>
  <v-container>
    <v-breadcrumbs
      :items="breadcrumbs"
      class="px-0 pt-0 d-none d-sm-flex"
    />
    <spinner v-if="!gym || !sprayWall" />
    <div v-else>
      <!-- HEADER -->
      <div class="mb-4 d-flex flex-nowrap align-center">
        <v-btn
          icon
          variant="text"
          class="mr-1 d-sm-none"
          :to="`${gym.app_paths.admin}/spray-walls`"
          exact
        >
          <v-icon color="primary">
            {{ mdiArrowLeft }}
          </v-icon>
        </v-btn>
        <v-icon color="primary" class="mr-2">
          {{ oblykSprayWall }}
        </v-icon>
        <h1 class="text-headline-medium font-weight-bold mb-0 mr-2 text-truncate">
          {{ sprayWall.title }}
        </h1>
      </div>

      <v-row>
        <!-- PICTURE -->
        <v-col cols="12" md="5">
          <!-- STATUS ALERTS -->
          <v-alert
            v-if="sprayWall.archived_at !== null"
            variant="tonal"
            density="compact"
            color="warning"
            :icon="mdiArchive"
            class="mb-3"
          >
            {{ $t('components.sprayWall.archived') }}
          </v-alert>
          <v-alert
            v-if="sprayWall.draft"
            variant="tonal"
            color="amber-darken-2"
            :icon="mdiFileEditOutline"
            class="mb-3"
          >
            Ce spray wall est en brouillon
          </v-alert>
          <v-card class="overflow-hidden">
            <v-img
              :src="imageVariant(sprayWall.attachments.picture, { fit: 'scale-down', width: 720, height: 720 })"
              :aspect-ratio="4 / 3"
            >
              <div class="pa-3">
                <v-chip
                  v-if="sprayWall.archived_at !== null"
                  size="small"
                  class="mr-1"
                >
                  <v-icon size="x-small" start>
                    {{ mdiArchive }}
                  </v-icon>
                  {{ $t('common.archived') }}
                </v-chip>
                <v-chip
                  v-else-if="sprayWall.draft"
                  size="small"
                  color="amber"
                  class="mr-1"
                  variant="flat"
                >
                  {{ $t('common.draft') }}
                </v-chip>
                <v-chip
                  v-else
                  size="small"
                  color="green"
                  class="mr-1"
                  variant="flat"
                >
                  <v-icon size="x-small" start>
                    {{ mdiCheckCircle }}
                  </v-icon>
                  {{ $t('common.published') }}
                </v-chip>
              </div>
            </v-img>
          </v-card>
        </v-col>

        <v-col cols="12" md="7">
          <!-- FIGURES -->
          <v-row density="compact">
            <v-col
              v-for="figure in figures"
              :key="figure.key"
              cols="4"
            >
              <v-sheet
                rounded
                class="text-center py-3 px-1 full-height"
              >
                <v-icon color="deep-purple-accent-2" class="mb-1">
                  {{ figure.icon }}
                </v-icon>
                <div class="text-headline-medium font-weight-bold">
                  {{ figure.value }}
                </div>
                <div class="text-body-small text-medium-emphasis text-truncate">
                  {{ figure.label }}
                </div>
              </v-sheet>
            </v-col>
          </v-row>

          <!-- SECTOR -->
          <v-card
            v-if="sprayWall.gym_sector"
            :to="sprayWall.gym_sector.app_path"
            rounded
            class="mt-3 py-0 rounded"
          >
            <v-list-item lines="two">
              <template #prepend>
                <div class="mr-3 pt-1">
                  <v-icon>{{ mdiMapMarkerOutline }}</v-icon>
                </div>
              </template>
                <v-list-item-subtitle>{{ $t('models.sprayWall.sector') }}</v-list-item-subtitle>
                <v-list-item-title>{{ sprayWall.gym_sector.name }}</v-list-item-title>
              <template #append>
                <v-list-item-action>
                  <v-icon size="small">
                    {{ mdiChevronRight }}
                  </v-icon>
                </v-list-item-action>
              </template>
            </v-list-item>
          </v-card>

          <!-- PUBLIC PAGE -->
          <v-card
            :to="sprayWall.app_path"
            rounded
            class="mt-3 py-0 rounded"
          >
            <v-list-item lines="two">
              <template #prepend>
                <div class="mr-3 pt-1">
                  <v-icon>{{ oblykSprayWall }}</v-icon>
                </div>
              </template>
                <v-list-item-subtitle>
                  {{ $t('components.gymAdmin.publicPage') }}
                </v-list-item-subtitle>
                <v-list-item-title>{{ sprayWall.name }}</v-list-item-title>
              <template #append>
                <v-list-item-action>
                  <v-icon size="small">
                    {{ mdiChevronRight }}
                  </v-icon>
                </v-list-item-action>
              </template>
            </v-list-item>
          </v-card>

          <!-- MAIN ACTIONS -->
          <div class="mt-4 d-flex flex-column flex-sm-row">
            <v-btn
              color="deep-purple-accent-3"
              class="text-white"
              elevation="0"
              size="large"
              :to="`${sprayWall.admin_app_path}/studio`"
            >
              <v-icon start>
                {{ oblykAddHold }}
              </v-icon>
              {{ $t('actions.drawnHolds') }}
            </v-btn>
          </div>

          <!-- SECONDARY ACTIONS -->
          <v-divider class="my-4" />
          <div class="d-flex justify-center justify-md-start flex-wrap ga-1">
            <v-btn
              variant="outlined"
              class="mb-1"
              :to="`${sprayWall.admin_app_path}/edit`"
            >
              <v-icon start>
                {{ mdiPencil }}
              </v-icon>
              {{ $t('actions.edit') }}
            </v-btn>
            <v-btn
              variant="tonal"
              class="mb-1"
              :color="sprayWall.archived_at ? null : 'warning'"
              :loading="loadingToggleArchived"
              @click="toggleArchived"
            >
              <v-icon start>
                {{ sprayWall.archived_at ? mdiArchiveArrowUp : mdiArchiveArrowDown }}
              </v-icon>
              {{ $t(sprayWall.archived_at ? 'actions.unArchive' : 'actions.archive') }}
            </v-btn>
            <v-btn
              v-if="sprayWall.archived_at === null"
              variant="tonal"
              class="mb-1"
              color="warning"
              :loading="loadingTogglePublish"
              @click="toggleDraft"
            >
              <v-icon start>
                {{ sprayWall.draft ? mdiPublish : mdiPublishOff }}
              </v-icon>
              {{ $t(sprayWall.draft ? 'actions.publish' : 'actions.unPublish') }}
            </v-btn>
            <v-btn
              v-if="sprayWall.spray_wall_routes_count === 0"
              variant="tonal"
              color="red"
              class="mb-1"
              :loading="loadingDelete"
              @click="deleteSprayWall"
            >
              <v-icon left>
                {{ mdiTrashCan }}
              </v-icon>
              {{ $t('actions.delete') }}
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </div>
  </v-container>
</template>

<script>
import {
  mdiPencil,
  mdiPublish,
  mdiPublishOff,
  mdiArchive,
  mdiArchiveArrowDown,
  mdiArchiveArrowUp,
  mdiArrowLeft,
  mdiCheckCircle,
  mdiChevronRight,
  mdiEyeOutline,
  mdiFileEditOutline,
  mdiMapMarkerOutline,
  mdiSourceBranch,
  mdiAccountGroupOutline,
  mdiTrashCan
} from '@mdi/js'
import { oblykSprayWall, oblykAddHold } from 'assets/oblyk-icons'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import Spinner from '~/components/layouts/Spiner.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { Spinner },
  mixins: [GymFetchConcern, ImageVariantHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiPencil,
      mdiPublish,
      mdiPublishOff,
      oblykSprayWall,
      oblykAddHold,
      mdiArchive,
      mdiArchiveArrowDown,
      mdiArchiveArrowUp,
      mdiArrowLeft,
      mdiCheckCircle,
      mdiChevronRight,
      mdiEyeOutline,
      mdiFileEditOutline,
      mdiMapMarkerOutline,
      mdiTrashCan
    }
  },

  data () {
    return {
      sprayWall: null,
      loadingTogglePublish: false,
      loadingToggleArchived: false,
      loadingDelete: false
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.sprayWalls.sprayWall.title', { name: this.sprayWall?.title })
    }
  },

  computed: {
    figures () {
      return [
        {
          key: 'holds',
          icon: oblykAddHold,
          value: this.sprayWall.spray_wall_holds_count || 0,
          label: this.$t('common.holds')
        },
        {
          key: 'routes',
          icon: mdiSourceBranch,
          value: this.sprayWall.spray_wall_routes_count || 0,
          label: this.$t('components.sprayWallRoute.problemsPluralised', this.sprayWall.spray_wall_routes_count || 0)
        },
        {
          key: 'setters',
          icon: mdiAccountGroupOutline,
          value: this.sprayWall.spray_wall_users_count || 0,
          label: this.$t('components.sprayWallRoute.settersPluralised', this.sprayWall.spray_wall_users_count || 0)
        }
      ]
    },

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
        },
        {
          title: this.sprayWall?.title,
          to: `${this.gym?.app_paths?.admin}/spray-walls/${this.sprayWall?.id}`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getSprayWall()
  },

  methods: {
    getSprayWall () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}`)
        .then((resp) => {
          this.sprayWall = resp.data
        })
        .finally(() => {
          this.loadingTogglePublish = false
          this.loadingToggleArchived = false
        })
    },

    toggleDraft () {
      this.loadingTogglePublish = true
      const endPoint = this.sprayWall.draft ? 'publish' : 'unpublish'
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}/${endPoint}`)
        .then(() => {
          this.getSprayWall()
        })
    },

    toggleArchived () {
      this.loadingToggleArchived = true
      const endPoint = this.sprayWall.archived_at === null ? 'archived' : 'unarchived'
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}/${endPoint}`)
        .then(() => {
          this.getSprayWall()
        })
    },

    deleteSprayWall () {
      if (confirm(this.$t('actions.areYouSur'))) {
        this.loadingDelete = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}`)
          .then(() => {
            this.$router.push(`${this.gym.app_paths.admin}/spray-walls`)
          })
      }
    }
  }
}
</script>
