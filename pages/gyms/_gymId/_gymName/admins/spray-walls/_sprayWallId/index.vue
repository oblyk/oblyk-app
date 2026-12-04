<template>
  <v-container>
    <v-breadcrumbs :items="breadcrumbs" />
    <div v-if="!gym || !sprayWall">
      Chargement ...
    </div>
    <div
      v-else
      class="d-flex"
    >
      <v-img
        :src="imageVariant(sprayWall.attachments.picture, { fit: 'scale-down', width: 720, height: 720 })"
        max-width="200"
        class="rounded mr-3"
      />
      <div class="d-flex flex-column">
        <div>
          <h3 class="mb-2">
            <v-icon color="primary" left>
              {{ oblykSprayWall }}
            </v-icon>
            <v-chip :to="`${sprayWall.admin_app_path}/edit`">
              {{ sprayWall.title }}
              <v-icon small right>
                {{ mdiPencil }}
              </v-icon>
            </v-chip>
          </h3>
          <p class="mb-1">
            <v-chip
              v-if="sprayWall.draft"
              color="amber"
              small
            >
              {{ $t('common.draft') }}
            </v-chip>
            <strong>
              {{ $tc('common.holdsCount', sprayWall.spray_wall_holds_count, { count: sprayWall.spray_wall_holds_count }) }}
            </strong>,
            <strong>
              {{ sprayWall.spray_wall_routes_count }} blocs
            </strong>
          </p>
          <p v-if="sprayWall.gym_sector">
            Secteur :
            <v-chip
              :to="`${sprayWall.admin_app_path}/edit`"
              small
            >
              {{ sprayWall.gym_sector.name }}
              <v-icon x-small right>
                {{ mdiPencil }}
              </v-icon>
            </v-chip>
          </p>
          <v-btn
            :to="sprayWall.app_path"
            outlined
            text
          >
            <v-icon left color="deep-purple accent-4">
              {{ oblykSprayWall }}
            </v-icon>
            Page publique
          </v-btn>
          <v-alert
            v-if="sprayWall.archived_at !== null"
            text
            class="mt-2"
            color="warning"
          >
            {{ $t('components.sprayWall.archived') }}
          </v-alert>
        </div>

        <!-- ACTIONS -->
        <div class="mt-auto border-top pt-2">
          <v-btn
            :to="`${sprayWall.admin_app_path}/studio`"
            outlined
            text
          >
            <v-icon left>
              {{ oblykAddHold }}
            </v-icon>
            {{ $t('actions.drawnHolds') }}
          </v-btn>
          <v-btn
            v-if="sprayWall.draft"
            outlined
            text
            :loading="loadingPublish"
            @click="publish"
          >
            <v-icon left>
              {{ mdiPublish }}
            </v-icon>
            {{ $t('actions.publish') }}
          </v-btn>
          <v-btn
            outlined
            text
            :loading="loadingToggleArchived"
            @click="toggleArchived"
          >
            <v-icon left>
              {{ sprayWall.archived_at ? mdiArchiveArrowUp : mdiArchiveArrowDown }}
            </v-icon>
            {{ $t(sprayWall.archived_at ? 'actions.unArchive' : 'actions.archive') }}
          </v-btn>
        </div>
      </div>
    </div>
  </v-container>
</template>

<script>
import { mdiPencil, mdiPublish, mdiArchiveArrowDown, mdiArchiveArrowUp } from '@mdi/js'
import { oblykSprayWall, oblykAddHold } from 'assets/oblyk-icons'
import { GymFetchConcern } from '~/concerns/GymFetchConcern'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  meta: { orphanRoute: true },
  mixins: [GymFetchConcern, ImageVariantHelpers],
  middleware: ['auth', 'gymAdmin'],

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Spray Wall %{name}'
      },
      en: {
        metaTitle: 'Spray Wall %{name}'
      }
    }
  },

  data () {
    return {
      sprayWall: null,
      loadingPublish: false,
      loadingToggleArchived: false,

      mdiPencil,
      mdiPublish,
      oblykSprayWall,
      oblykAddHold,
      mdiArchiveArrowDown,
      mdiArchiveArrowUp
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.sprayWall?.title })
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          text: this.gym?.name,
          disable: true
        },
        {
          text: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.adminPath}`,
          exact: true
        },
        {
          text: this.$t('components.gymAdmin.sprayWalls'),
          to: `${this.gym?.adminPath}/spray-walls`,
          exact: true
        },
        {
          text: this.sprayWall?.title,
          to: `${this.gym?.adminPath}/spray-walls/${this.sprayWall?.id}`,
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
          this.loadingPublish = false
          this.loadingToggleArchived = false
        })
    },

    publish () {
      this.loadingPublish = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.$route.params.gymId}/spray_walls/${this.$route.params.sprayWallId}/publish`)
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
    }
  }
}
</script>
