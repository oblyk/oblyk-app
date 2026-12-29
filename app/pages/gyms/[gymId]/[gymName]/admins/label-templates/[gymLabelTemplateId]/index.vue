<template>
  <div>
    <page-header
      :title="gymLabelTemplate?.name || '…'"
      fluid-container
    />
    <v-container fluid>
      <spinner v-if="loadingGymLabelTemplate || gym === null" />
      <div v-else>
        <v-row class="gym-label-container">
          <v-col
            cols="12"
            md="6"
            lg="4"
            :class="$vuetify.display.mobile ? 'label-form-screen-height' : 'full-height'"
          >
            <v-card class="full-height d-flex flex-column">
              <v-card-title class="py-2 border-bottom">
                <v-icon start>
                  {{ mdiTune }}
                </v-icon>
                Paramètre de l'étiquette
              </v-card-title>
              <div class="py-4 attributes-list flex-grow-1 flex-shrink-0 overflow-y-auto">
                <div
                  v-if="!editing"
                  class="d-flex flex-column full-height"
                >
                  <div class="px-4 overflow-y-auto">
                    <description-line
                      :icon="mdiAlphaA"
                      :item-title="$t('models.gymLabelTemplate.name')"
                      :item-value="gymLabelTemplate.name"
                      class="mb-3"
                    />
                    <description-line
                      :icon="mdiFileExportOutline"
                      :item-title="$t('models.gymLabelTemplate.page_format')"
                      :item-value="$t(`models.gymLabelTemplate.page_format_list.${gymLabelTemplate.page_format}`)"
                      class="mb-3"
                    />
                    <description-line
                      :icon="mdiPhoneRotateLandscape"
                      :item-title="$t('models.gymLabelTemplate.page_direction')"
                      :item-value="$t(`models.gymLabelTemplate.page_direction_list.${gymLabelTemplate.page_direction}`)"
                      class="mb-3"
                    />
                    <description-line
                      :icon="mdiEyeSettings"
                      item-title="Options d'affichage"
                      class="mb-3"
                    >
                      <template #content>
                        <p
                          v-for="(displayType, displayTypeIndex) in displayList"
                          :key="`display-type-index-${displayTypeIndex}`"
                        >
                          <v-icon
                            start
                            size="small"
                          >
                            {{ gymLabelTemplate[displayType] ? mdiCheckboxMarked : mdiCheckboxBlankOutline }}
                          </v-icon>
                          {{ $t(`models.gymLabelTemplate.${displayType}`) }}
                        </p>
                      </template>
                    </description-line>
                    <v-alert
                      class="mt-4"
                      type="info"
                      variant="tonal"
                    >
                      Cliquez sur modifier pour voir et modifier tous les paramètres de votre étiquette
                    </v-alert>
                  </div>

                  <!-- Edit and more options -->
                  <div class="px-4 pt-4 text-right mt-auto">
                    <v-btn
                      variant="outlined"
                      :loading="loadingCopy"
                      @click="copy()"
                    >
                      <v-icon start>
                        {{ mdiContentCopy }}
                      </v-icon>
                      {{ $t('actions.create_copy') }}
                    </v-btn>
                    <v-btn
                      variant="outlined"
                      @click="editing = true"
                    >
                      <v-icon start>
                        {{ mdiPencil }}
                      </v-icon>
                      {{ $t('actions.edit') }}
                    </v-btn>
                    <v-btn
                      v-if="gymLabelTemplate.archived_at !== null"
                      variant="outlined"
                      @click="unarchived"
                    >
                      <v-icon start>
                        {{ mdiPower }}
                      </v-icon>
                      {{ $t('actions.activate') }}
                    </v-btn>
                    <v-menu>
                      <template #activator="{ props }">
                        <v-btn
                          :loading="loadingAction"
                          variant="outlined"
                          min-width="30"
                          v-bind="props"
                        >
                          <v-icon>
                            {{ mdiDotsVertical }}
                          </v-icon>
                        </v-btn>
                      </template>
                      <v-list>
                        <v-list-item @click="editing = true">
                          <template #prepend>
                            <v-icon>
                              {{ mdiPencil }}
                            </v-icon>
                          </template>
                          <v-list-item-title>
                            {{ $t('actions.edit') }}
                          </v-list-item-title>
                        </v-list-item>
                        <v-divider />
                        <v-list-item
                          v-if="gymLabelTemplate.archived_at === null"
                          @click="archived()"
                        >
                          <template #prepend>
                            <v-icon color="red">
                              {{ mdiPower }}
                            </v-icon>
                          </template>
                          <v-list-item-title class="text-red">
                            {{ $t('actions.deactivate') }}
                          </v-list-item-title>
                        </v-list-item>
                        <v-list-item @click="deleteGymLabel()">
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
                  </div>
                </div>
                <div
                  v-else
                  class="full-height"
                >
                  <gym-label-template-form
                    :gym="gym"
                    :gym-label-template="gymLabelTemplate"
                    submit-methode="put"
                    :callback="updateCallback"
                    :finish-callback="finishEditing"
                  />
                </div>
              </div>
            </v-card>
          </v-col>
          <v-col :class="$vuetify.display.mobile ? 'label-form-screen-height' : 'full-height'">
            <v-card class="full-height d-flex flex-column back-app-color">
              <v-card-title class="d-flex py-2 border-bottom rounded sheet-background-color align-center">
                <div>
                  <v-icon start>
                    {{ mdiEyeOutline }}
                  </v-icon>
                  Prévisualisation
                </div>
                <div class="ml-auto d-flex">
                  <v-btn
                    title="Afficher les lignes de constructions"
                    icon
                    size="small"
                    variant="text"
                    :color="construction_line ? 'primary' : null"
                    @click="switchConstructionLine()"
                  >
                    <v-icon>
                      {{ mdiVectorSquareEdit }}
                    </v-icon>
                  </v-btn>
                  <v-btn
                    title="Ouvrir le PDF dans un nouvel onglet"
                    icon
                    size="small"
                    variant="text"
                    @click="openPdfPreview"
                  >
                    <v-icon>
                      {{ mdiFullscreen }}
                    </v-icon>
                  </v-btn>
                  <v-btn
                    :loading="loadingPreview"
                    icon
                    size="small"
                    variant="text"
                    title="Rafraichir la prévisualisation"
                    @click="preview"
                  >
                    <v-icon>
                      {{ mdiRefresh }}
                    </v-icon>
                  </v-btn>
                  <v-select
                    v-model="previewRouteSet"
                    :items="previewSets"
                    item-title="text"
                    item-value="value"
                    class="ml-1"
                    label="Lignes pour la prévisualisation"
                    variant="outlined"
                    density="compact"
                    hide-details
                    @update:model-value="preview"
                  />
                </div>
              </v-card-title>
              <p
                v-if="pdfPreviewError"
                class="text-center text-error pa-4"
              >
                {{ pdfPreviewError }}
              </p>
              <iframe
                v-else-if="pdfPreview"
                :key="pdfPreview"
                :src="pdfPreview"
                title="Aperçu du PDF"
                class="label-template-viewer mt-3"
              />
            </v-card>
          </v-col>
        </v-row>
      </div>
    </v-container>
  </div>
</template>

<script>
import {
  mdiAlphaA,
  mdiEyeSettings,
  mdiCheckboxMarked,
  mdiCheckboxBlankOutline,
  mdiPhoneRotateLandscape,
  mdiFileExportOutline,
  mdiRefresh,
  mdiTune,
  mdiEyeOutline,
  mdiPencil,
  mdiDotsVertical,
  mdiDelete,
  mdiPower,
  mdiFullscreen,
  mdiVectorSquareEdit,
  mdiContentCopy
} from '@mdi/js'
import { GymLabelTemplateConcern } from '~/concerns/GymLabelTemplateConcern'
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import DescriptionLine from '~/components/ui/DescriptionLine'
import GymLabelTemplateForm from '~/components/gymLabelTemplates/forms/GymLabelTemplateForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { GymLabelPdfHelpers } from '~/mixins/GymLabelPdfHelpers'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, GymLabelTemplateForm, DescriptionLine, Spinner },
  mixins: [GymLabelTemplateConcern, GymFetchConcern, GymLabelPdfHelpers],

  setup () {
    return {
      ...useGymFetchConcern(),
      mdiAlphaA,
      mdiEyeSettings,
      mdiCheckboxMarked,
      mdiCheckboxBlankOutline,
      mdiPhoneRotateLandscape,
      mdiFileExportOutline,
      mdiRefresh,
      mdiTune,
      mdiEyeOutline,
      mdiPencil,
      mdiDotsVertical,
      mdiDelete,
      mdiPower,
      mdiFullscreen,
      mdiVectorSquareEdit,
      mdiContentCopy
    }
  },

  data () {
    return {
      loadingPreview: false,
      loadingAction: false,
      loadingCopy: false,
      pdfPreview: null,
      pdfPreviewError: null,
      construction_line: false,
      displayList: [
        'display_points',
        'display_openers',
        'display_opened_at',
        'display_name',
        'display_description',
        'display_anchor',
        'display_climbing_style',
        'display_grade',
        'display_tag_and_hold'
      ],
      previewSets: [
        { value: 'simple', text: 'Voies simple' },
        { value: 'multi_pitch', text: 'Voies avec plusieurs longueurs' }
      ],
      previewRouteSet: 'simple',
      editing: false
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.labelTemplates.gymLabelTemplate.title', { name: this.gymLabelTemplate?.name })
    }
  },

  watch: {
    'gymLabelTemplate.id' (id) {
      if (id) { this.preview() }
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.editing = urlParams.get('start_editing') === 'true'
  },

  beforeUnmount () {
    if (this.pdfPreview) { window.URL.revokeObjectURL(this.pdfPreview) }
  },

  methods: {
    updateCallback (gymLabelTemplate) {
      this.gymLabelTemplate = gymLabelTemplate
      this.preview()
    },

    finishEditing () {
      this.editing = false
    },

    preview () {
      this.loadPdfPreview()
    },

    pdfPreviewParams () {
      return {
        preview_routes_set: this.previewRouteSet,
        reference: '[Réf]',
        construction_line: this.construction_line ? 'true' : 'false',
        // Only used by the API when the template page format or direction is "free"
        page_format: 'A4',
        page_direction: 'portrait'
      }
    },

    loadPdfPreview () {
      this.loadingPreview = true
      this.GLP_getPdf(this.gymLabelTemplate.gym.id, this.gymLabelTemplate.id, this.pdfPreviewParams())
        .then(({ url }) => {
          if (this.pdfPreview) { window.URL.revokeObjectURL(this.pdfPreview) }
          this.pdfPreview = url
          this.pdfPreviewError = null
        })
        .catch(() => {
          this.pdfPreviewError = "La prévisualisation du PDF n'a pas fonctionné"
        })
        .finally(() => {
          this.loadingPreview = false
        })
    },

    openPdfPreview () {
      this.GLP_openPdf(this.GLP_getPdf(this.gymLabelTemplate.gym.id, this.gymLabelTemplate.id, this.pdfPreviewParams()))
        .catch(() => {
          this.pdfPreviewError = "La prévisualisation du PDF n'a pas fonctionné"
        })
    },

    switchConstructionLine () {
      this.construction_line = !this.construction_line
      this.preview()
    },

    archived () {
      if (confirm(this.$t('common.areYouSurArchived'))) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .put(`/gyms/${this.gym.id}/gym_label_templates/${this.gymLabelTemplate.id}/archived`)
          .then((resp) => {
            this.gymLabelTemplate = resp.data
          })
          .finally(() => {
            this.loadingAction = false
          })
      }
    },

    unarchived () {
      this.loadingAction = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.gym.id}/gym_label_templates/${this.gymLabelTemplate.id}/unarchived`)
        .then((resp) => {
          this.gymLabelTemplate = resp.data
        })
        .finally(() => {
          this.loadingAction = false
        })
    },

    deleteGymLabel () {
      if (confirm(this.$t('common.areYouSurToDelete'))) {
        this.loadingAction = true
        new OblykApi(this.$axios, this.$auth)
          .delete(`/gyms/${this.gym.id}/gym_label_templates/${this.gymLabelTemplate.id}`)
          .then(() => {
            this.$backStack.leaveDeleted(`${this.gym.app_paths.admin}/label-templates`, 'gymLabelTemplateId')
          })
          .finally(() => {
            this.loadingAction = false
          })
      }
    },

    copy () {
      this.loadingCopy = true
      new OblykApi(this.$axios, this.$auth)
        .post(`/gyms/${this.gym.id}/gym_label_templates/${this.gymLabelTemplate.id}/copy`)
        .then((resp) => {
          const gymLabelTemplate = resp.data
          this.$router.push(gymLabelTemplate.app_admin_path)
        })
        .finally(() => {
          this.loadingCopy = false
        })
    }
  }
}
</script>

<style lang="scss">
.gym-label-container {
  /* app bar (64px) + container padding (2 x 10px) + page header (64px) */
  height: calc(100vh - 148px);
  .label-template-viewer {
    height: 100%;
    width: 100%;
    border: none;
  }
  .attributes-list {
    max-height: calc(100% - 45px);
  }
  .label-form-screen-height {
    height: calc(100vh - 165px);
  }
}
@media only screen and (max-width: 900px) {
  .gym-label-container {
    height: auto;
  }
}
</style>
