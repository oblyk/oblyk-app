<template>
  <v-container fluid>
    <spinner v-if="loadingGymLabelTemplate || gym === null" />
    <div v-else>
      <v-breadcrumbs :items="breadcrumbs" />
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
                        icon
                        variant="outlined"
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
            <v-card-title class="d-flex py-2 border-bottom rounded sheet-background-color">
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
                  variant="text"
                  :color="construction_line ? 'primary' : null"
                  @click="switchConstructionLine()"
                >
                  <v-icon>
                    {{ mdiVectorSquareEdit }}
                  </v-icon>
                </v-btn>
                <v-btn
                  target="_blank"
                  title="Voir en plein page"
                  :to="`${gymLabelTemplate.app_admin_path}/print?preview_routes_set=${previewRouteSet}&reference=[Réf]&preview=true&construction_line=${construction_line ? 'true' : 'false'}`"
                  icon
                  variant="text"
                >
                  <v-icon>
                    {{ mdiFullscreen }}
                  </v-icon>
                </v-btn>
                <v-btn
                  target="_blank"
                  title="Faire un test d'impression"
                  :to="`${gymLabelTemplate.app_admin_path}/print?preview_routes_set=${previewRouteSet}&reference=[Réf]&construction_line=${construction_line ? 'true' : 'false'}`"
                  icon
                  variant="text"
                >
                  <v-icon>
                    {{ mdiPrinter }}
                  </v-icon>
                </v-btn>
                <v-btn
                  :loading="loadingPreview"
                  icon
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
                  @update:model-value="iframeRefreshKey += 1"
                />
              </div>
            </v-card-title>
            <iframe
              :ref="`preview-refresh-${iframeRefreshKey}`"
              :src="`${gymLabelTemplate.app_admin_path}/print?preview=true&preview_index=${iframeRefreshKey}&preview_routes_set=${previewRouteSet}&reference=[Réf]&construction_line=${construction_line ? 'true' : 'false'}`"
              class="label-template-viewer"
            />
          </v-card>
        </v-col>
      </v-row>
    </div>
  </v-container>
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
  mdiPrinter,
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
import Spinner from '~/components/layouts/Spiner'
import DescriptionLine from '~/components/ui/DescriptionLine'
import GymLabelTemplateForm from '~/components/gymLabelTemplates/forms/GymLabelTemplateForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymLabelTemplateForm, DescriptionLine, Spinner },
  mixins: [GymLabelTemplateConcern, GymFetchConcern],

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
      mdiPrinter,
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
      editing: false,
      iframeRefreshKey: 0
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Étiquette : {name}'
      },
      en: {
        metaTitle: 'Label : {name}'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.gymLabelTemplate?.name })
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
          title: this.$t('components.gymAdmin.labelTemplate'),
          to: `${this.gym?.app_paths?.admin}/label-templates`,
          exact: true
        },
        {
          title: this.gymLabelTemplate?.name,
          to: `${this.gym?.app_paths?.admin}/label-templates/${this.gymLabelTemplate?.id}`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.editing = urlParams.get('start_editing') === 'true'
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
      this.iframeRefreshKey += 1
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
            this.$router.push(`${this.gym.app_paths.admin}/label-templates`)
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
  height: calc(100vh - 125px);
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
