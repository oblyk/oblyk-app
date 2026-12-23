<template>
  <v-dialog
    v-model="attachModal"
    max-width="450"
  >
    <v-card>
      <v-card-title class="pl-3">
        <div
          v-if="tab === 'mainTab'"
          class="pl-4"
        >
          Ajouter à ma publication ...
        </div>

        <div v-else>
          <v-btn
            icon
            variant="text"
            class="mr-2"
            @click="tab = 'mainTab'"
          >
            <v-icon color="primary">
              {{ mdiArrowLeft }}
            </v-icon>
          </v-btn>
          {{ items[tab].name }}
        </div>
      </v-card-title>
      <v-card-text>
        <v-tabs-window v-model="tab">
          <v-tabs-window-item value="mainTab">
            <div class="rounded-sm border pa-1">
              <v-list density="compact">
                <v-list-item
                  v-for="(item, itemIndex) in items"
                  :key="`item-index-${itemIndex}`"
                  @click="tab = item.tab"
                >
                  <template #prepend>
                    <v-icon>
                      {{ item.icon }}
                    </v-icon>
                  </template>
                  <v-list-item-title>
                    {{ item.name }}
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </div>
          </v-tabs-window-item>
          <v-tabs-window-item
            v-if="publishableType === 'Gym'"
            value="gymRoutes"
          >
            <v-alert color="blue" variant="tonal">
              Pour ajouter des voies ou blocs à votre publication, rendez vous sur votre topo ou sur le tableau des voies, chercher les voies que vous souhaitez ajouter et ajouter les à votre publication
            </v-alert>
            <div class="text-center">
              <v-btn
                color="primary"
                elevation="0"
                :to="`${publishable.app_path}/admins/routes/tables`"
              >
                <v-icon start>
                  {{ mdiTable }}
                </v-icon>
                {{ $t('components.gymAdmin.table') }}
              </v-btn>
              <v-btn
                color="primary"
                elevation="0"
                :to="publishable.app_paths.admin_space"
              >
                <v-icon start>
                  {{ mdiSourceBranch }}
                </v-icon>
                {{ $t('components.gym.tabs.guideBook') }}
              </v-btn>
            </div>
          </v-tabs-window-item>
          <v-tabs-window-item
            v-if="publishableType === 'Gym'"
            value="gymSector"
          >
            <v-alert color="blue" variant="tonal">
              Pour ajouter un secteur à votre publication, rendez vous sur votre topo, cliquez sur le secteur à partager et ajoutez le à votre publication
            </v-alert>
            <div class="text-center">
              <v-btn
                color="primary"
                elevation="0"
                :to="publishable.app_paths.admin_space"
              >
                <v-icon start>
                  {{ mdiSourceBranch }}
                </v-icon>
                {{ $t('components.gym.tabs.guideBook') }}
              </v-btn>
            </div>
          </v-tabs-window-item>
          <v-tabs-window-item
            v-if="publishableType === 'Gym'"
            value="gymSpace"
          >
            <v-skeleton-loader v-if="loadingGymSpaces" type="list-item-avatar-two-line" />
            <div v-else>
              <gym-space-list-item
                v-for="(gymSpace, gymSpaceIndex) in gymSpaces"
                :key="`gymSpace-${gymSpaceIndex}`"
                :gym-space="gymSpace"
                bordered
                class="mb-1"
                :callback="addGymSpace"
              />
            </div>
          </v-tabs-window-item>
          <v-tabs-window-item
            v-if="publishableType === 'Gym'"
            value="contest"
          >
            <v-skeleton-loader v-if="loadingContests" type="list-item-avatar-two-line" />
            <div v-else>
              <contest-item-list
                v-for="(contest, contestIndex) in contests"
                :key="`contest-${contestIndex}`"
                :contest="contest"
                :callback="addContest"
              />
            </div>
          </v-tabs-window-item>
          <v-tabs-window-item
            v-if="publishableType === 'Gym'"
            value="sprayWall"
          >
            <v-skeleton-loader v-if="loadingSprayWalls" type="list-item-avatar-two-line" />
            <div v-else>
              <spray-wall-list-item
                v-for="(sprayWall, sprayWallIndex) in sprayWalls"
                :key="`sprayWall-${sprayWallIndex}`"
                :spray-wall="sprayWall"
                bordered
                :callback="addSprayWall"
              />
            </div>
          </v-tabs-window-item>
          <v-tabs-window-item value="picture">
            Une photo
          </v-tabs-window-item>
          <v-tabs-window-item value="gym">
            <gym-search-form
              :linkable-result="false"
              :callback="addGym"
            />
          </v-tabs-window-item>
          <v-tabs-window-item value="crag" class="pt-2">
            <crag-search-form
              :linkable-result="false"
              :callback="addCrag"
            />
          </v-tabs-window-item>
          <v-tabs-window-item value="cragRoute" class="pt-2">
            <crag-route-search
              :linkable-result="false"
              :callback="addCragRoute"
            />
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import {
  mdiSourceBranch,
  mdiTextureBox,
  mdiTrophy,
  mdiTerrain,
  mdiArrowLeft,
  mdiTable,
  mdiMap
} from '@mdi/js'
import { oblykIndoor, oblykSprayWall } from '~/assets/oblyk-icons'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CragSearchForm from '~/components/crags/forms/CragSearchForm'
import GymSearchForm from '~/components/gyms/forms/GymSearchForm'
import ContestItemList from '~/components/contests/ContestItemList'
import GymSpaceListItem from '~/components/gymSpaces/GymSpaceListItem'
import CragRouteSearch from '~/components/cragRoutes/partial/CragRouteSearch'
import SprayWallListItem from '~/components/sprayWalls/SprayWallListItem.vue'

export default {
  name: 'PublicationAttachmentsModal',
  components: { SprayWallListItem, CragRouteSearch, GymSpaceListItem, ContestItemList, GymSearchForm, CragSearchForm },

  props: {
    publishable: {
      type: Object,
      required: true
    },
    publishableType: {
      type: String,
      required: true
    },
    publication: {
      type: Object,
      default: null
    },
    addAttachmentsCallback: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiSourceBranch,
      mdiArrowLeft,
      mdiTable
    }
  },

  data () {
    return {
      attachModal: false,
      tab: 'mainTab',
      loadingContests: true,
      contests: [],
      loadingGymSpaces: true,
      gymSpaces: [],
      loadingSprayWalls: true,
      sprayWalls: []
    }
  },

  computed: {
    items () {
      let commonItems = {}
      let gymItems = {}
      if (this.publishableType === 'Gym') {
        gymItems = {
          gymRoutes: { name: 'Des voies / blocs de ma salle', icon: mdiSourceBranch, tab: 'gymRoutes' },
          gymSector: { name: 'Un secteur', icon: mdiTextureBox, tab: 'gymSector' },
          gymSpace: { name: 'Un espace', icon: mdiMap, tab: 'gymSpace' },
          contest: { name: 'Un contest', icon: mdiTrophy, tab: 'contest' },
          sprayWall: { name: 'Un spray wall', icon: oblykSprayWall, tab: 'sprayWall' }
        }
      }
      commonItems = {
        gym: { name: 'Une salle', icon: oblykIndoor, tab: 'gym' },
        crag: { name: 'Une falaise', icon: mdiTerrain, tab: 'crag' },
        cragRoute: { name: 'Une voie / bloc extérieur', icon: mdiSourceBranch, tab: 'cragRoute' }
      }
      return { ...gymItems, ...commonItems }
    }
  },

  watch: {
    tab () {
      if (this.tab === 'contest' && this.contests.length === 0) {
        this.getContests()
      } else if (this.tab === 'gymSpace' && this.gymSpaces.length === 0) {
        this.getGymSpaces()
      } else if (this.tab === 'sprayWall' && this.sprayWalls.length === 0) {
        this.getSprayWalls()
      }
    }
  },

  methods: {
    openModal () {
      this.attachModal = true
    },

    addCrag (crag) {
      this.addAttachmentsCallback([{ attachable_type: 'Crag', attachable_id: crag.id }])
      this.closeModal()
    },

    addGym (gym) {
      this.addAttachmentsCallback([{ attachable_type: 'Gym', attachable_id: gym.id }])
      this.closeModal()
    },

    addCragRoute (cragRoute) {
      this.addAttachmentsCallback([{ attachable_type: 'CragRoute', attachable_id: cragRoute.id }])
      this.closeModal()
    },

    addContest (contest) {
      this.addAttachmentsCallback([{ attachable_type: 'Contest', attachable_id: contest.id }])
      this.closeModal()
    },

    addSprayWall (sprayWall) {
      this.addAttachmentsCallback([{ attachable_type: 'SprayWall', attachable_id: sprayWall.id }])
      this.closeModal()
    },

    addGymSpace (gymSpace) {
      this.addAttachmentsCallback([{ attachable_type: 'GymSpace', attachable_id: gymSpace.id }])
      this.closeModal()
    },

    getContests () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.publishable.id}/contests`, { active: 'true' })
        .then((resp) => {
          this.contests = resp.data
        })
        .finally(() => {
          this.loadingContests = false
        })
    },

    getGymSpaces () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.publishable.id}/gym_spaces`)
        .then((resp) => {
          this.gymSpaces = resp.data
        })
        .finally(() => {
          this.loadingGymSpaces = false
        })
    },

    getSprayWalls () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.publishable.id}/spray_walls`, { active: 'true' })
        .then((resp) => {
          this.sprayWalls = resp.data
        })
        .finally(() => {
          this.loadingSprayWalls = false
        })
    },

    closeModal () {
      this.tab = 'mainTab'
      this.loadingContests = true
      this.contests = []
      this.loadingGymSpaces = true
      this.gymSpaces = true
      this.attachModal = false
    }
  }
}
</script>
