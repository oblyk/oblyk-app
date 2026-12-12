<template>
  <v-row class="app-height">
    <v-col
      cols="4"
      class="full-height overflow-y-auto pr-0"
    >
      <v-sheet class="rounded pa-4 ma-1">
        <div
          v-if="!startEditing"
          class="d-flex border-bottom pb-2 mb-3"
        >
          <v-menu
            v-if="gymSpace"
          >
            <template #activator="{ props }">
              <v-btn
                size="large"
                icon
                variant="text"
                v-bind="props"
              >
                <v-icon>
                  {{ mdiArrowLeft }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item
                :to="`${gymSpace.gym.admin_app_path}/spaces/edit-three-d`"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiArrowUpLeft }}
                  </v-icon>
                </template>
                <v-list-item-title>
                  Éditeur 3D de la salle
                </v-list-item-title>
              </v-list-item>
              <v-list-item
                :to="gymSpace.app_path"
              >
                <template #prepend>
                  <v-icon>
                    {{ mdiArrowLeft }}
                  </v-icon>
                </template>
                <v-list-item-title>
                  {{ gymSpace.name }}
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
          <h2 class="text-center flex-grow-1 pt-1">
            Éditeur 3D
          </h2>
          <v-menu v-if="gymSpace">
            <template #activator="{ props }">
              <v-btn
                icon
                variant="text"
                class="mt-1"
                v-bind="props"
              >
                <v-icon>
                  {{ mdiDotsVertical }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item :to="`${gymSpace.app_path}/edit`">
                <template #prepend>
                  <v-icon>
                    {{ mdiPencil }}
                  </v-icon>
                </template>
                  {{ $t('actions.editSpace') }}
              </v-list-item>
              <v-list-item :to="`${gymSpace.gym.admin_app_path}/spaces/${gymSpace.id}/take-three-d-picture`">
                <template #prepend>
                  <v-icon>
                    {{ mdiCamera }}
                  </v-icon>
                </template>
                  {{ $t('actions.takeCapture') }}
              </v-list-item>
              <v-list-item :to="`${gymSpace.app_path}/upload-3d`">
                <template #prepend>
                  <v-icon>
                    {{ mdiCube }}
                  </v-icon>
                </template>
                  <span v-text="gymSpace.have_three_d ? 'Réimporter le 3D' : 'Importer un 3D'" />
              </v-list-item>
            </v-list>
          </v-menu>
        </div>
        <div v-if="!startEditing">
          <p class="text-decoration-underline font-weight-bold mb-1">
            Liste des secteurs :
          </p>
          <v-skeleton-loader
            v-if="loadingSectors"
            type="list-item,list-item"
          />
          <div v-else>
            <v-list class="mx-n4" lines="two">
              <v-list-item
                v-for="(sector, sectorIndex) in gymSectors"
                :key="`sector-${sectorIndex}`"
                @click="startEditSector(sector)"
              >
                  <v-list-item-title>
                    {{ sector.name }}
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    <v-chip
                      v-if="!sector.have_three_d_path"
                      color="amber-darken-2"
                      variant="outlined"
                      size="small"
                    >
                      Tracé manquant
                    </v-chip>
                    <span v-if="sector.three_d_height">
                      Hauteur : {{ sector.three_d_height }} mètres
                    </span>
                  </v-list-item-subtitle>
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
                        <v-list-item
                          :to="`${sector.sector_app_path}/edit?redirect_to=${$route.fullPath}`"
                        >
                          <template #prepend>
                            <v-icon>{{ mdiPencil }}</v-icon>
                          </template>
                          <v-list-item-title>
                            {{ $t('actions.edit') }}
                          </v-list-item-title>
                        </v-list-item>
                        <v-list-item
                          @click="editLabelPosition(sector)"
                        >
                          <template #prepend>
                            <v-icon>{{ mdiAlphaLCircleOutline }}</v-icon>
                          </template>
                          <v-list-item-title>
                            Modifier la position du label
                          </v-list-item-title>
                        </v-list-item>
                        <v-divider v-if="sector.three_d_height" />
                        <v-list-item
                          v-if="sector.three_d_height"
                          @click="deleteSectorPath(sector)"
                        >
                          <template #prepend>
                            <v-icon color="red">
                              {{ mdiTrashCan }}
                            </v-icon>
                          </template>
                          <v-list-item-title class="text-red">
                            Supprimer le tracé
                          </v-list-item-title>
                        </v-list-item>
                      </v-list>
                    </v-menu>
                  </v-list-item-action>
                </template>
              </v-list-item>
            </v-list>
            <div
              v-if="gymSpace"
              class="mt-4"
            >
              <div class="text-center">
                <v-btn
                  variant="text"
                  :to="`${gymSpace.app_path}/sectors/new?redirect_to=${$route.fullPath}`"
                >
                  <v-icon start>
                    {{ mdiVectorSquarePlus }}
                  </v-icon>
                  Ajouter un secteur
                </v-btn>
              </div>
              <div class="border-top mt-3 pt-3">
                <span @click="showMoreOption = !showMoreOption">
                  <v-icon start>
                    {{ showMoreOption ? mdiMenuDown : mdiMenuRight }}
                  </v-icon>
                  plus d'options
                </span>
              </div>
              <div
                v-if="showMoreOption"
                class="pt-2"
              >
                <v-alert
                  v-if="gymSpace.representation_type === '2d_picture'"
                  class="border mb-0"
                >
                  <p class="font-weight-bold mb-1">
                    Note :
                  </p>
                  <p class="mb-1">
                    Votre espace est paramétré pour utiliser la représentation 2D.
                  </p>
                  <p class="mb-4">
                    Quand vous aurez fini de tracer vos secteurs, cliquer sur <strong>[passer en 3D]</strong>.
                  </p>
                  <v-btn
                    elevation="0"
                    block
                    :loading="loadingSwitch"
                    @click="switchRepresentationTo('3d')"
                  >
                    Passer en 3D
                  </v-btn>
                </v-alert>
                <v-alert
                  v-if="gymSpace.representation_type === '3d'"
                  class="border mb-0"
                >
                  <p class="mb-2">
                    Passer la représentation de votre espace en 2D.
                  </p>
                  <v-btn
                    elevation="0"
                    block
                    :loading="loadingSwitch"
                    @click="switchRepresentationTo('2d_picture')"
                  >
                    Passer en 2D
                  </v-btn>
                </v-alert>
              </div>
            </div>
          </div>
        </div>
        <div v-if="editSector !== null">
          <v-btn
            variant="text"
            block
            size="small"
            class="justify-start"
            @click="cancel"
          >
            <v-icon start>
              {{ mdiArrowLeft }}
            </v-icon>
            Liste des secteurs
          </v-btn>
          <p class="mt-2 mb-4">
            Edition de : <strong class="text-decoration-underline">{{ editSector.name }}</strong>
          </p>
          <p class="mb-4">
            Ajuster la hauteur de votre secteur par rapport au sol. Cliquez sur le voile bleu pour tracer votre secteur.
          </p>
          <p class="mb-4">
            <strong>Tips :</strong> Passez en vue de dessus pour plus de simplicité.
          </p>
          <v-text-field
            v-model="sectorHeight"
            label="Hauteur du secteur"
            suffix="mètre"
            type="number"
            step="0.1"
            variant="outlined"
          />
          <v-text-field
            v-model="sectorElevated"
            label="Élevation par rapport au sol"
            suffix="mètre"
            type="number"
            step="0.1"
            variant="outlined"
          />
          <div class="text-right">
            <v-btn
              variant="outlined"
              size="small"
              @click="cancel"
            >
              {{ $t('actions.cancel') }}
            </v-btn>
            <v-btn
              size="small"
              color="primary"
              elevation="0"
              :loading="editLoading"
              @click="save"
            >
              {{ $t('actions.save') }}
            </v-btn>
          </div>
        </div>
        <div v-if="editLabelPositionSector !== null">
          <v-btn
            variant="text"
            block
            size="small"
            class="justify-start"
            @click="cancel"
          >
            <v-icon start>
              {{ mdiArrowLeft }}
            </v-icon>
            Liste des secteurs
          </v-btn>
          <p class="mt-2 mb-1">
            Position du label de : <strong class="text-decoration-underline">{{ editLabelPositionSector.name }}</strong>
          </p>
          <p class="text-disabled mb-5">
            Par défaut le label au dessus d'un secteur est centré sur le plan horizontal (50% sur X et 50 % sur Z) et est placé à 0,2 mètre au dessus du secteur.<br>
          </p>
          <v-text-field
            v-model="labelX"
            label="Centrage X"
            suffix="%"
            type="number"
            variant="outlined"
            @update:model-value="emitLabelPosition"
          />
          <v-text-field
            v-model="labelZ"
            label="Centrage Z"
            suffix="%"
            type="number"
            variant="outlined"
            @update:model-value="emitLabelPosition"
          />
          <v-text-field
            v-model="labelY"
            label="Élevation Y"
            suffix="mètre"
            type="number"
            variant="outlined"
            @update:model-value="emitLabelPosition"
          />
          <div class="text-right">
            <v-btn
              variant="outlined"
              size="small"
              @click="cancel"
            >
              {{ $t('actions.cancel') }}
            </v-btn>
            <v-btn
              size="small"
              color="primary"
              elevation="0"
              :loading="savingLabelPosition"
              @click="saveLabelPosition"
            >
              {{ $t('actions.save') }}
            </v-btn>
          </div>
        </div>
      </v-sheet>
    </v-col>
    <v-col cols="8" class="pb-0 pl-0">
      <client-only>
        <gym-space-three-d-editor
          v-if="gymSpace && gymSpace.three_d_gltf_url"
          ref="gymSpaceThreeDEditor"
          :gym-space="gymSpace"
          :sector-click-callback="clickOnSector"
          :editing-sector-height="sectorHeight"
          :editing-sector-elevated="sectorElevated"
          :init-sector-height-callback="initSectorHeight"
          :edit-label-position="labelPositionProps"
        />
        <gym-space-three-d-missing
          v-if="gymSpace && gymSpace.three_d_gltf_url === null"
          :gym-space="gymSpace"
          :gym="gymSpace.gym"
        />
      </client-only>
    </v-col>
  </v-row>
</template>

<script>
import {
  mdiArrowLeft,
  mdiVectorSquarePlus,
  mdiFormatColorFill,
  mdiDotsVertical,
  mdiTrashCan,
  mdiPencil,
  mdiCamera,
  mdiCube,
  mdiMenuDown,
  mdiMenuRight,
  mdiArrowUpLeft,
  mdiAlphaLCircleOutline
} from '@mdi/js'
import { GymSpaceConcern, useGymSpaceConcern } from '~/concerns/GymSpaceConcern'
import { GymFetchConcern } from '~/concerns/GymFetchConcern'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymSpaceThreeDMissing from '~/components/gymSpaces/GymSpaceThreeDMissing.vue'
const GymSpaceThreeDEditor = defineAsyncComponent(() => import('~/components/gymSpaces/GymSpaceThreeDEditor'))

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymSpaceThreeDMissing, GymSpaceThreeDEditor },
  mixins: [GymFetchConcern, GymSpaceConcern],

  setup () {
    return {
      ...useGymSpaceConcern(),
      mdiArrowLeft,
      mdiVectorSquarePlus,
      mdiFormatColorFill,
      mdiDotsVertical,
      mdiTrashCan,
      mdiPencil,
      mdiCamera,
      mdiCube,
      mdiMenuDown,
      mdiMenuRight,
      mdiArrowUpLeft,
      mdiAlphaLCircleOutline
    }
  },

  data () {
    return {
      startEditing: false,
      editSector: null,
      editLoading: false,
      gymSectors: [],
      loadingSectors: true,
      showSectorId: null,
      sectorHeight: null,
      sectorElevated: null,
      showMoreOption: false,
      loadingSwitch: false,
      editLabelPositionSector: null,
      savingLabelPosition: false,
      labelPositionProps: null,

      labelX: null,
      labelY: null,
      labelZ: null
    }
  },

  watch: {
    gymSpace () {
      if (this.gymSpace && this.gymSpace.representation_type === '2d_picture') {
        this.showMoreOption = true
      }
    }
  },

  mounted () {
    this.getSectors()
  },

  methods: {
    getSectors () {
      this.loadingSectors = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_spaces/${this.$route.params.gymSpaceId}/gym_sectors`)
        .then((resp) => {
          this.gymSectors = []
          for (const sector of resp.data) {
            this.gymSectors.push(sector)
          }
        })
        .finally(() => {
          this.loadingSectors = false
        })
    },

    clickOnSector (sector) {
      const gymSector = this.gymSectors.find(gSector => gSector.id === sector.id)
      this.sectorHeight = gymSector.three_d_height
      this.sectorElevated = gymSector.three_d_elevated
      this.startEditSector(gymSector)
    },

    startEditSector (sector) {
      this.editSector = sector
      if (sector.three_d_height) {
        this.sectorHeight = sector.three_d_height
      }
      this.sectorElevated = sector.three_d_elevated || 0
      this.startEditing = true
      setTimeout(() => {
        this.$refs.gymSpaceThreeDEditor.startEditingSector(sector)
      }, 100)
    },

    emitLabelPosition () {
      this.labelPositionProps = {
        x: parseInt(this.labelX),
        y: parseFloat(this.labelY.toString().replace(',', '.')),
        z: parseInt(this.labelZ),
        id: this.editLabelPositionSector.id
      }
    },

    editLabelPosition (sector) {
      this.editLabelPositionSector = sector
      if (sector.three_d_label_options) {
        this.labelX = sector.three_d_label_options?.x === null ? 50 : sector.three_d_label_options.x
        this.labelZ = sector.three_d_label_options?.z === null ? 50 : sector.three_d_label_options.z
        this.labelY = sector.three_d_label_options?.y === null ? 0.2 : sector.three_d_label_options.y
      } else {
        this.labelX = 50
        this.labelZ = 50
        this.labelY = 0.2
      }
      this.startEditing = true
    },

    initSectorHeight (height) {
      this.sectorHeight = height
    },

    cancel () {
      this.$refs.gymSpaceThreeDEditor.endEditingSector()
      this.editSector = null
      if (this.editLabelPositionSector !== null) {
        if (this.editLabelPositionSector.three_d_label_options) {
          this.labelX = this.editLabelPositionSector.three_d_label_options?.x === null ? 50 : this.editLabelPositionSector.three_d_label_options.x
          this.labelZ = this.editLabelPositionSector.three_d_label_options?.z === null ? 50 : this.editLabelPositionSector.three_d_label_options.z
          this.labelY = this.editLabelPositionSector.three_d_label_options?.y === null ? 0.2 : this.editLabelPositionSector.three_d_label_options.y
        } else {
          this.labelX = 50
          this.labelZ = 50
          this.labelY = 0.2
        }
        this.labelPositionProps = {
          x: parseInt(this.labelX),
          y: parseFloat(this.labelY.toString().replace(',', '.')),
          z: parseInt(this.labelZ),
          id: this.editLabelPositionSector.id
        }
      }
      this.editLabelPositionSector = null
      this.startEditing = false
    },

    save () {
      const points = this.$refs.gymSpaceThreeDEditor.getSectorPoints()
      this.$refs.gymSpaceThreeDEditor.endEditingSector()
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}/gym_sectors/${this.editSector.id}`, {
          gym_sector: {
            gym_id: this.gymSpace.gym.id,
            gym_space_id: this.gymSpace.id,
            id: this.editSector.id,
            three_d_path: points,
            three_d_height: this.sectorHeight,
            three_d_elevated: this.sectorElevated
          }
        })
        .then(() => {
          this.getSectors()
          this.$refs.gymSpaceThreeDEditor.sectorsBuilder()
        })
        .finally(() => {
          this.editLoading = false
          this.editSector = null
          this.startEditing = false
        })
    },

    saveLabelPosition () {
      this.savingLabelPosition = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}/gym_sectors/${this.editLabelPositionSector.id}`, {
          gym_sector: {
            gym_id: this.gymSpace.gym.id,
            gym_space_id: this.gymSpace.id,
            id: this.editLabelPositionSector.id,
            three_d_label_options: {
              x: parseInt(this.labelX),
              y: parseFloat(this.labelY.toString().replace(',', '.')),
              z: parseInt(this.labelZ)
            }
          }
        })
        .then(() => {
          this.getSectors()
          this.$refs.gymSpaceThreeDEditor.sectorsBuilder()
        })
        .finally(() => {
          this.savingLabelPosition = false
          this.editLabelPositionSector = null
          this.startEditing = false
        })
    },

    switchRepresentationTo (representationType) {
      this.loadingSwitch = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}`, {
          gym_space: {
            gym_id: this.gymSpace.gym.id,
            id: this.gymSpace.id,
            representation_type: representationType
          }
        })
        .finally(() => {
          location.reload()
        })
    },

    deleteSectorPath (sector) {
      this.editLoading = true
      this.$refs.gymSpaceThreeDEditor.endEditingSector()
      new OblykApi(this.$axios, this.$auth)
        .delete(`/gyms/${this.gymSpace.gym.id}/gym_spaces/${this.gymSpace.id}/gym_sectors/${sector.id}/delete_three_d_path`)
        .then(() => {
          this.getSectors()
          this.$refs.gymSpaceThreeDEditor.sectorsBuilder()
        })
        .finally(() => {
          this.editLoading = false
          this.editSector = null
          this.startEditing = false
        })
    }
  }
}
</script>
<style lang="scss">
.sectors-list-three-d {
  position: absolute;
  top: 0;
  left: 0;
  will-change: opacity;
  transition: opacity 0.2s;
  opacity: 1;
  .sector-label-in-space {
    position: absolute;
    top: 0;
    left: 0;
    white-space: nowrap;
    background-color: rgba(255, 255, 255, 0.8);
    font-size: 0.6em;
    padding: 2px 3px;
  }
  &.--in-dragging-scene {
    opacity: 0.3;
    .sector-label-in-space {
      background-color: rgba(255, 255, 255, 0);
    }
  }
}
</style>
