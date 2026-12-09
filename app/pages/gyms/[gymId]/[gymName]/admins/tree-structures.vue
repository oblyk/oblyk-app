<template>
  <v-container>
    <p
      v-if="loadingStructure || !gym"
      class="text-center my-5"
    >
      {{ $t('common.loading') }}
    </p>

    <div v-else>
      <v-breadcrumbs :items="breadcrumbs" />

      <v-row class="mb-2">
        <v-col>
          <h2>
            {{ $t('components.gymSpace.list') }}
          </h2>
        </v-col>
        <v-col class="text-right">
          <v-btn
            variant="outlined"
            color="primary"
            :to="`${gym.app_paths.admin}/space-groups/new`"
          >
            <v-icon start>
              {{ mdiCardPlusOutline }}
            </v-icon>
            {{ $t('actions.createGroup') }}
          </v-btn>
        </v-col>
      </v-row>

      <!-- Space group -->
      <div
        v-for="(gymSpaceGroup, gymSpaceGroupIndex) in spaceGroups"
        :key="`gym-space-group-${gymSpaceGroupIndex}`"
        class="pa-4 rounded mb-8"
        style="border-style: dashed; border-color: rgb(100, 100, 100); border-width: 2px"
      >
        <v-list-item class="mb-n6 mt-n3">
            <v-list-item-title>
              <v-chip
                size="small"
                class="mr-2"
              >
                {{ gymSpaceGroup.order }}
              </v-chip>
              {{ $t('common.group') }} :
              <strong class="text-decoration-underline">
                {{ gymSpaceGroup.name }}
              </strong>
            </v-list-item-title>
          <template #append>
            <v-list-item-action>
              <v-menu>
                <template #activator="{ props }">
                  <v-btn
                    icon
                    variant="text"
                    v-bind="props"
                  >
                    <v-icon>
                      {{ mdiDotsVertical }}
                    </v-icon>
                  </v-btn>
                </template>
                <v-list>
                  <!-- Edit Space group -->
                  <v-list-item
                    :to="`${gymSpaceGroup.gym.app_path}/admins/space-groups/${gymSpaceGroup.id}/edit?redirect_to=${$route.fullPath}`"
                  >
                    <template #prepend>
                      <v-icon>{{ mdiPencil }}</v-icon>
                    </template>
                    <v-list-item-title>
                      {{ $t('actions.edit') }}
                    </v-list-item-title>
                  </v-list-item>
                  <v-divider />
                  <v-list-item
                    @click="deleteSpaceGroup(gymSpaceGroup.id)"
                  >
                    <template #prepend>
                      <v-icon color="red">
                        {{ mdiDelete }}
                      </v-icon>
                    </template>
                    <v-list-item-title class="text-red">
                      {{ $t('actions.delete') }}
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </v-list-item-action>
          </template>
        </v-list-item>
        <div>
          <v-sheet
            v-for="(space, spaceIndex) in gymSpaceGroup.spaces"
            :key="`space-group-index-${spaceIndex}`"
            class="pa-4 rounded mt-6"
          >
            <gym-space-tree-detail
              :gym-space="space"
              :get-structures="getStructures"
              :start-loading-structures="startLoading"
            />
          </v-sheet>
        </div>
      </div>

      <!-- Space without group -->
      <v-sheet
        v-for="(space, spaceIndex) in spaces"
        :key="`space-index-${spaceIndex}`"
        class="pa-4 rounded mt-6"
      >
        <gym-space-tree-detail
          :gym-space="space"
          :get-structures="getStructures"
          :start-loading-structures="startLoading"
        />
      </v-sheet>

      <!-- Archived gym space -->
      <p
        v-if="archivedSpaces && archivedSpaces.length > 0"
        class="font-weight-bold mt-8 mb-2"
      >
        {{ $t('components.gymSpace.archived') }}
      </p>
      <v-sheet
        v-for="(space, spaceIndex) in archivedSpaces"
        :key="`archived-space-index-${spaceIndex}`"
        class="pa-4 rounded mb-6"
      >
        <gym-space-tree-detail
          :gym-space="space"
          :get-structures="getStructures"
          :start-loading-structures="startLoading"
        />
      </v-sheet>
    </div>
  </v-container>
</template>

<script>
import { mdiCardPlusOutline, mdiGroup, mdiDotsVertical, mdiPencil, mdiDelete } from '@mdi/js'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymSpaceTreeDetail from '~/components/gymSpaces/GymSpaceTreeDetail.vue'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymSpaceTreeDetail },
  mixins: [GymFetchConcern],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiCardPlusOutline,
      mdiGroup,
      mdiDotsVertical,
      mdiPencil,
      mdiDelete
    }
  },

  data () {
    return {
      loadingStructure: true,
      spaces: null,
      archivedSpaces: null,
      spaceGroups: null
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
          title: this.$t('components.gymAdmin.structure')
        }
      ]
    }
  },

  mounted () {
    this.getStructures()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'La structure'
      },
      en: {
        metaTitle: 'Structure'
      }
    }
  },

  methods: {
    getStructures () {
      this.loadingStructure = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/tree_structures`)
        .then((resp) => {
          this.spaces = []
          this.spaceGroups = []
          this.archivedSpaces = []

          // Space group
          for (const spaceGroup of resp.data.gym.gym_space_groups) {
            const spaces = []
            for (const gymSpace of spaceGroup.gym_spaces) {
              const sectors = []
              for (const gymSector of gymSpace.gym_sectors) {
                sectors.push(gymSector)
              }
              const space = gymSpace
              space.sectors = sectors
              spaces.push(space)
            }
            const group = spaceGroup
            group.spaces = spaces
            this.spaceGroups.push(group)
          }

          // Space without group
          for (const gymSpace of resp.data.gym.gym_spaces) {
            const sectors = []
            for (const gymSector of gymSpace.gym_sectors) {
              sectors.push(gymSector)
            }
            const space = gymSpace
            space.sectors = sectors
            this.spaces.push(space)
          }

          // Archived spaces
          for (const gymSpace of resp.data.gym.archived_gym_spaces) {
            const sectors = []
            for (const gymSector of gymSpace.gym_sectors) {
              sectors.push(gymSector)
            }
            const space = gymSpace
            space.sectors = sectors
            this.archivedSpaces.push(space)
          }
        })
        .finally(() => {
          this.loadingStructure = false
        })
    },

    startLoading () {
      this.loadingStructure = true
    },

    deleteSpaceGroup (spaceGroupId) {
      this.loadingStructure = true
      new OblykApi(this.$axios, this.$auth)
        .delete(`/gyms/${this.gym.id}/gym_space_groups/${spaceGroupId}`)
        .finally(() => {
          this.getStructures()
        })
    }
  }
}
</script>
