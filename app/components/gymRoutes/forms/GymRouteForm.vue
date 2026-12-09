<template>
  <div>
    <spinner v-if="loadingLevels" :full-height="false" />

    <v-form
      v-if="!loadingLevels"
      @submit.prevent="submit()"
    >
      <!-- Difficulty preset -->
      <gym-route-level-input
        v-model="data.level_index"
        :levels="gymLevels[data.climbing_type]"
        :icon="mdiOrderBoolDescending"
        :change-callback="onChangeLevelPreset"
      />

      <!-- Gym sub level -->
      <gym-route-sub-level-input
        v-model="data.sub_level"
        :gym-levels="gymLevels"
        :climbing-type="data.climbing_type"
      />

      <!-- Route name -->
      <v-row :class="cragRoute.name ? 'mb-0' : 'mb-4'">
        <v-col
          v-if="gymSector.anchor"
          cols="3"
        >
          <v-text-field
            v-model="data.anchor_number"
            variant="outlined"
            type="number"
            hide-details
            :label="$t('models.gymRoute.anchor_number')"
          />
        </v-col>
        <v-col>
          <v-text-field
            v-model="data.name"
            variant="outlined"
            hide-details
            :prepend-inner-icon="mdiFormatLetterCase"
            :label="$t('models.gymRoute.name')"
          >
            <template #append-outer>
              <v-tooltip
                location="bottom"
              >
                <template #activator="{ props }">
                  <v-btn
                    class="mt-n2"
                    tabindex="-1"
                    icon
                    variant="text"
                    :loading="findingRandomName"
                    @click="findRandomRoute"
                  >
                    <v-icon v-bind="props">
                      {{ mdiShuffleVariant }}
                    </v-icon>
                  </v-btn>
                </template>
                {{ $t('components.gymRoute.findRandomName') }}
              </v-tooltip>
            </template>
          </v-text-field>
        </v-col>
      </v-row>

      <!-- Random crag route name and information -->
      <p
        v-if="cragRoute.name"
        class="mb-5"
      >
        {{ $t('components.gymRoute.refTo') }} :
        <u>{{ cragRoute.name }} {{ cragRoute.grade_to_s }}</u>,
        <nuxt-link class="mr-1" :to="cragRoute.crag.app_path" target="_blank">
          {{ cragRoute.crag.name }}
        </nuxt-link>
        <cite>({{ cragRoute.crag.city }})</cite>
      </p>

      <!-- Anchors number suggestion -->
      <div
        v-if="gymSector.anchor && gymSector.anchor_ranges !== null && gymSector.anchor_ranges.length > 1"
        class="mt-n4 mb-4"
      >
        <v-icon color="amber">
          {{ mdiCreation }}
        </v-icon>
        {{ $t('models.cragRoute.anchor') }} :
        <v-chip
          v-for="(anchorNumber, anchorIndex) in gymSector.anchor_ranges"
          :key="`anchor-index-${anchorIndex}`"
          variant="outlined"
          class="vertical-align-middle"
          @click="data.anchor_number = anchorNumber"
        >
          {{ $t('models.cragRoute.anchor') }} n°{{ anchorNumber }}
        </v-chip>
      </div>

      <div>
        <!-- Multi pitch route if sector accept this -->
        <v-checkbox
          v-show="(gymSector.can_be_more_than_one_pitch)"
          v-model="multiPitch"
          :label="$t('components.gymRoute.multiPitchRoute')"
        />

        <!-- Grade + (height and tags by pitch in multi pitches) -->
        <v-row
          v-for="(section, sectionIndex) in data.sections"
          :key="`section-index-${sectionIndex}`"
        >
          <!-- If route use grade like 7a, 6b, etc. -->
          <v-col v-show="(gymLevels[data.climbing_type].grade_system !== null)">
            <v-text-field
              v-model="section.grade"
              variant="outlined"
              hide-details
              :prepend-inner-icon="mdiExponent"
              :required="gymLevels[data.climbing_type].grade_system !== null"
              :label="multiPitch ? $t('models.gymRoute.grade_by_section', { index: sectionIndex + 1 }) : $t('models.gymRoute.grade')"
            />
            <div
              v-if="gradeSuggestions.length > 0"
              class="mb-1 mt-1"
            >
              <v-icon color="amber">
                {{ mdiCreation }}
              </v-icon>
              {{ $t('models.gymRoute.grade') }} :
              <v-chip
                v-for="(gradeSuggestion, gradeSuggestionIndex) in gradeSuggestions"
                :key="`grade-suggestion-index-${gradeSuggestionIndex}`"
                variant="outlined"
                @click="section.grade = gradeSuggestion"
              >
                {{ gradeSuggestion }}
              </v-chip>
            </div>
          </v-col>

          <!-- height by section if more than one pitch -->
          <v-col v-if="multiPitch" cols="4">
            <v-text-field
              v-model="section.height"
              variant="outlined"
              hide-details
              type="number"
              :prepend-inner-icon="mdiArrowExpandVertical"
              :label="$t('models.gymRoute.height_by_section', { index: sectionIndex + 1 })"
            />
          </v-col>

          <!-- Tags by section if more than one pitch -->
          <v-col v-if="multiPitch" cols="12">
            <indoor-climbing-styles-input
              v-model="section.styles"
              :gym="gymSector.gym"
              :climbing-type="data.climbing_type"
              :icon="mdiPaletteSwatchOutline"
              :label="$t('models.gymRoute.styles_by_section', { index: sectionIndex + 1 })"
            />
          </v-col>
        </v-row>

        <!-- Button for add pitch-->
        <div
          v-if="multiPitch"
          class="text-right mt-1"
        >
          <v-btn
            v-if="data.sections.length > 1"
            icon
            variant="text"
            class="mr-3"
            :title="$t('components.gymRoute.removePitch')"
            @click="removePitch()"
          >
            <v-icon>
              {{ mdiMinus }}
            </v-icon>
          </v-btn>

          <v-btn
            icon
            :title="$t('components.gymRoute.addPitch')"
            variant="outlined"
            color="primary"
            @click="addPitch()"
          >
            <v-icon>
              {{ mdiPlus }}
            </v-icon>
          </v-btn>
        </div>

        <!-- Tag and holds color -->
        <div class="mt-5">
          <!-- Tag colors -->
          <color-input
            v-show="['tag', 'hold_and_tag'].includes(gymLevels[data.climbing_type].level_representation)"
            v-model="data.tag_colors"
            :label="$t('models.gymRoute.tag_colors')"
            icon="Bookmark"
            :multiple="true"
            :colors-limit="2"
            hide-details
            :prepend-inner-icon="mdiTag"
            class="mb-5"
          />

          <!-- Hold colors -->
          <color-input
            v-show="['hold', 'hold_and_tag'].includes(gymLevels[data.climbing_type].level_representation)"
            v-model="data.hold_colors"
            :label="$t('models.gymRoute.hold_colors')"
            icon="Circle"
            hide-details
            :multiple="true"
            :prepend-inner-icon="mdiChartBubble"
            :colors-limit="2"
            class="mb-5"
          />
        </div>
      </div>

      <!-- Openers -->
      <gym-opener-input
        v-model="data.gym_opener_ids"
        :gym="gymSector.gym"
        :icon="mdiScrewdriver"
        hide-details
        :with-deactivated-opener="isEditingForm()"
        class="mb-5"
      />

      <!-- Tags -->
      <div v-if="!multiPitch">
        <indoor-climbing-styles-input
          v-for="(value, index) in data.sections"
          :key="`style-index-${index}`"
          v-model="value.styles"
          :gym="gymSector.gym"
          :climbing-type="data.climbing_type"
          :icon="mdiPaletteSwatchOutline"
          :label="multiPitch ? $t('models.gymRoute.styles_by_section', { index: index + 1 }) : $t('models.gymRoute.styles')"
          hide-details
          class="mb-5"
        />
      </div>

      <!-- Description -->
      <markdown-input
        v-model="data.description"
        :label="$t('models.gymRoute.description')"
      />

      <!-- Open at -->
      <date-picker-menu-input
        v-model="data.opened_at"
        :icon="mdiCalendarToday"
        :label="$t('models.gymRoute.opened_at')"
      />

      <!-- Sector -->
      <v-select
        v-if="isEditingForm()"
        v-model="data.gym_sector_id"
        :items="similarSectors"
        item-title="name"
        item-value="id"
        :label="$t('models.gymRoute.gym_sector_id')"
        variant="outlined"
        required
        :loading="loadingSimilarSector"
      />

      <!-- Points -->
      <v-checkbox
        v-model="showPoint"
        :label="$t('models.gymRoute.fixedPoints')"
        class="mt-n2"
        @update:model-value="changePoint"
      />
      <v-text-field
        v-if="showPoint"
        v-model="data.points"
        variant="outlined"
        type="number"
        suffix="points"
        :label="$t('models.gymRoute.points')"
      />

      <!-- Params form sector (height and climbing type) -->
      <p class="text-title-small mb-4">
        <span @click="showResultingParameters = !showResultingParameters">
          <v-icon start>
            {{ showResultingParameters ? mdiChevronDown : mdiChevronRight }}
          </v-icon>
          {{ $t('components.gymRoute.resultingParametersOf', { name: gymSector.name }) }}
        </span>
      </p>

      <div v-show="showResultingParameters">
        <!-- Climbing Type -->
        <v-select
          v-model="data.climbing_type"
          :items="climbingGymList"
          item-title="text"
          item-value="value"
          :label="$t('models.gymRoute.climbing_type')"
          variant="outlined"
          required
        />

        <!-- Height -->
        <v-text-field
          v-model="data.height"
          variant="outlined"
          type="number"
          min="0"
          :label="multiPitch ? $t('models.gymRoute.height_total') : $t('models.gymRoute.height')"
          required
        />
      </div>

      <div class="text-right">
        <v-btn
          :loading="addingRoute"
          elevation="0"
          color="primary"
          @click="submit"
        >
          {{ $t(submitText()) }}
        </v-btn>
      </div>

      <client-only>
        <!-- After add dialog-->
        <v-dialog
          v-model="afterAddDialog"
          persistent
          width="350"
        >
          <v-card class="pa-4">
            <v-alert
              variant="tonal"
              type="success"
            >
              {{ $t('components.gymRoute.routeAdded') }} !
            </v-alert>
            <div v-if="newGymRoute">
              <p class="text-decoration-underline mb-4">
                {{ $t('common.whatDoYouWantToDo') }}
              </p>

              <!-- Go to picture -->
              <v-btn
                v-if="!hidePictureBtn"
                variant="outlined"
                size="large"
                block
                color="primary"
                class="mb-3"
                @click="openPictureDialog()"
              >
                <v-icon
                  class="mr-3"
                  start
                >
                  {{ mdiCameraPlus }}
                </v-icon>
                {{ $t('components.gymRoute.takeMainPicture') }}
              </v-btn>

              <!-- New adding -->
              <v-btn
                variant="outlined"
                size="large"
                block
                color="primary"
                class="mb-3"
                @click="resetForNewAdd()"
              >
                <v-icon
                  start
                  class="mr-3"
                >
                  {{ mdiSourceBranchPlus }}
                </v-icon>
                {{ $t('components.gymRoute.addNewRoute') }}
              </v-btn>

              <!-- Continuer d'ajouter -->
              <v-btn
                variant="outlined"
                size="large"
                block
                :to="newGymRoute.gym_space_app_path"
              >
                <v-icon
                  start
                  class="mr-3"
                >
                  {{ mdiArrowRightBoldBoxOutline }}
                </v-icon>
                {{ $t('common.goTo', { name: newGymRoute.gym_space.name }) }}
              </v-btn>
            </div>
          </v-card>
        </v-dialog>

        <!-- Picture dialog -->
        <v-dialog
          v-model="pictureDialog"
          persistent
          width="500"
        >
          <v-card
            v-if="newGymRoute"
          >
            <v-list-item>
              <template #prepend>
                <v-avatar>
                  <gym-route-tag-and-hold :gym-route="newGymRoute" />
                </v-avatar>
              </template>
                <v-list-item-title>
                  {{ pictureStep === 'main' ? $t('components.gymRoute.mainPicture') : $t('components.gymRoute.thumbnailPicture') }}
                </v-list-item-title>
                <v-list-item-subtitle style="white-space: normal">
                  {{ pictureStep === 'main' ? $t('components.gymRoute.mainPictureExplain') : $t('components.gymRoute.thumbnailPictureExplain') }}
                </v-list-item-subtitle>
            </v-list-item>
            <div
              v-if="newGymRoute"
              class="pa-4"
            >
              <gym-route-picture-form
                v-if="pictureStep === 'main'"
                :go-back-btn="false"
                :callback="pictureMainStepCallback"
                :gym-route="newGymRoute"
              />
              <gym-route-thumbnail-form
                v-if="pictureStep === 'thumbnail'"
                :go-back-btn="false"
                :gym-route="newGymRoute"
                :callback="pictureThumbnailStepCallback"
              />
            </div>
          </v-card>
        </v-dialog>
      </client-only>
    </v-form>
  </div>
</template>

<script>
import {
  mdiShuffleVariant,
  mdiChevronDown,
  mdiChevronRight,
  mdiPlus,
  mdiMinus,
  mdiChartBubble,
  mdiCameraPlus,
  mdiArrowLeft,
  mdiArrowRightBoldBoxOutline,
  mdiSourceBranchPlus,
  mdiCreation,
  mdiOrderBoolDescending,
  mdiFormatLetterCase,
  mdiExponent,
  mdiArrowExpandVertical,
  mdiPaletteSwatchOutline,
  mdiTag,
  mdiScrewdriver,
  mdiCalendarToday
} from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import { HoldColorsHelpers } from '@/mixins/HoldColorsHelpers'
import { DateHelpers } from '@/mixins/DateHelpers'
import { GradeMixin } from '~/mixins/GradeMixin'
import Spinner from '@/components/layouts/Spiner'
import ColorInput from '@/components/forms/ColorInput'
import MarkdownInput from '@/components/forms/MarkdownInput'
import GymOpenerInput from '~/components/forms/GymOpenerInput'
import DatePickerMenuInput from '~/components/forms/DatePickerMenuInput'
import IndoorClimbingStylesInput from '~/components/forms/IndoorClimbingStyleInput'
import GymRouteTagAndHold from '~/components/gymRoutes/partial/GymRouteTagAndHold'
import OblykApi from '~/services/oblyk-api/OblykApi'
import GymRouteLevelInput from '~/components/forms/GymRouteLevelInput'
import GymRouteSubLevelInput from '~/components/forms/GymRouteSubLevelInput'
const GymRouteThumbnailForm = defineAsyncComponent(() => import('~/components/gymRoutes/forms/GymRouteThumbnailForm'))
const GymRoutePictureForm = defineAsyncComponent(() => import('~/components/gymRoutes/forms/GymRoutePictureForm'))

export default {
  name: 'GymRouteForm',
  components: {
    GymRouteSubLevelInput,
    GymRouteLevelInput,
    GymRouteTagAndHold,
    IndoorClimbingStylesInput,
    GymRouteThumbnailForm,
    GymRoutePictureForm,
    DatePickerMenuInput,
    GymOpenerInput,
    MarkdownInput,
    ColorInput,
    Spinner
  },
  mixins: [FormHelpers, HoldColorsHelpers, DateHelpers, GradeMixin],
  props: {
    gymSector: {
      type: Object,
      default: null
    },
    gymRoute: {
      type: Object,
      default: null
    }
  },

  setup () {
    return {
      mdiShuffleVariant,
      mdiChevronDown,
      mdiChevronRight,
      mdiPlus,
      mdiMinus,
      mdiChartBubble,
      mdiCameraPlus,
      mdiArrowLeft,
      mdiArrowRightBoldBoxOutline,
      mdiSourceBranchPlus,
      mdiCreation,
      mdiOrderBoolDescending,
      mdiFormatLetterCase,
      mdiExponent,
      mdiArrowExpandVertical,
      mdiPaletteSwatchOutline,
      mdiTag,
      mdiScrewdriver,
      mdiCalendarToday
    }
  },

  data () {
    return {
      findingRandomName: false,
      cragRoute: {},
      redirectTo: null,
      nextAction: 'goToSpace',
      multiPitch: false,
      showResultingParameters: false,
      loadingLevels: true,
      loadingSimilarSector: true,
      similarSectors: [],
      afterAddDialog: false,
      addingRoute: false,
      pictureDialog: false,
      newGymRoute: null,
      pictureStep: 'main',
      hidePictureBtn: false,
      showPoint: this.gymRoute?.points,
      data: {
        id: this.gymRoute?.id,
        name: this.gymRoute?.name,
        gym_opener_ids: this.gymRoute?.gym_opener_ids || [],
        description: this.gymRoute?.description,
        height: this.gymRoute?.height || this.gymSector.height,
        points: this.gymRoute?.points || null,
        grade: this.gymRoute?.grade,
        level_index: this.gymRoute?.level_index,
        level_color: this.gymRoute?.level_color,
        level_length: this.gymRoute?.level_length,
        tag_colors: this.gymRoute?.tag_colors || [],
        hold_colors: this.gymRoute?.hold_colors || [],
        opened_at: this.gymRoute?.opened_at || this.ISODateToday(),
        climbing_type: this.gymRoute?.climbing_type || this.gymSector.climbing_type || 'sport_climbing',
        anchor_number: this.gymRoute?.anchor_number,
        sub_level: this.gymRoute?.sub_level,
        gym_space_id: this.gymSector.gym_space.id,
        gym_sector_id: null,
        gym_id: this.gymSector.gym.id,
        sections: this.gymRoute?.sections ?? [{ grade: null, height: null, styles: [] }]
      },
      climbingGymList: [
        { text: this.$t('models.climbs.sport_climbing'), value: 'sport_climbing' },
        { text: this.$t('models.climbs.bouldering'), value: 'bouldering' },
        { text: this.$t('models.climbs.pan'), value: 'pan' }
      ],
      gymLevels: {
        sport_climbing: null,
        bouldering: null,
        pan: null
      },
      gradeSuggestions: []
    }
  },

  watch: {
    multiPitch (newVal) {
      if (!newVal && this.data.sections.length > 1) {
        this.data.sections.splice(1)
      }
    }
  },

  mounted () {
    this.getGymLevels()
    this.multiPitch = this.data.sections.length > 1
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')

    // Set gym sector id
    this.data.gym_sector_id ||= this.gymSector.id
    if (this.isEditingForm()) {
      this.getSimilarSectors()
    } else if (this.gymSector.anchor && this.gymSector.anchor_ranges?.length === 1) {
      this.data.anchor_number = this.gymSector.anchor_ranges[0]
    }
  },

  methods: {
    submit () {
      this.addingRoute = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/gyms/${this.data.gym_id}/gym_spaces/${this.data.gym_space_id}/gym_sectors/${this.data.gym_sector_id}/gym_routes/${this.data.id}`, {
          gym_route: this.data
        })
        : new OblykApi(this.$axios, this.$auth).post(`/gyms/${this.data.gym_id}/gym_spaces/${this.data.gym_space_id}/gym_sectors/${this.data.gym_sector_id}/gym_routes`, {
          gym_route: this.data
        })

      promise
        .then((resp) => {
          this.newGymRoute = resp.data
          if (this.isEditingForm()) {
            this.$localforage.gymRoutes.removeItem(this.data.id)
          }
          if (this.redirectTo) {
            this.$router.push(this.redirectTo)
          } else if (!this.isEditingForm()) {
            this.afterAddDialog = true
          } else {
            this.$router.push(this.newGymRoute.gym_space_app_path)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'gymRoute')
        }).then(() => {
          this.addingRoute = false
        })
    },

    resetForNewAdd () {
      this.newGymRoute = null
      this.afterAddDialog = false
      this.pictureDialog = false
      this.hidePictureBtn = false
      this.pictureStep = 'main'
      this.data.id = null
      this.data.name = null
      this.data.description = null
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    },

    openPictureDialog () {
      this.afterAddDialog = false
      this.pictureDialog = true
    },

    pictureMainStepCallback (gymRoute) {
      this.newGymRoute = gymRoute
      this.pictureStep = 'thumbnail'
    },

    pictureThumbnailStepCallback (gymRoute) {
      this.afterAddDialog = true
      this.pictureDialog = false
      this.newGymRoute = gymRoute
      this.hidePictureBtn = true
    },

    findRandomRoute () {
      this.findingRandomName = true
      new OblykApi(this.$axios, this.$auth)
        .get('/public/crag_routes/random')
        .then((resp) => {
          this.cragRoute = resp.data
          this.data.name = this.cragRoute.name
        })
        .finally(() => {
          this.findingRandomName = false
        })
    },

    getSimilarSectors () {
      this.loadingSimilarSector = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gymSector.gym.id}/gym_routes/${this.gymRoute.id}/similar_sectors`)
        .then((resp) => {
          this.similarSectors = resp.data
        })
        .finally(() => {
          this.loadingSimilarSector = false
        })
    },

    addPitch () {
      this.data.sections.push({ grade: null, height: null, styles: [] })
    },

    removePitch () {
      this.data.sections.pop()
    },

    onChangeLevelPreset (level) {
      const gymLevel = this.gymLevels[this.data.climbing_type]
      this.gradeSuggestions = []
      if (['hold_and_tag', 'hold'].includes(gymLevel.level_representation)) {
        this.data.hold_colors = [level.color]
      }
      if (['hold_and_tag', 'tag'].includes(gymLevel.level_representation)) {
        this.data.tag_colors = [level.color]
      }
      if (gymLevel.grade_system !== null && level.average_grade) {
        for (let suggestionGrad = level.average_grade - 2; suggestionGrad <= level.average_grade + 2; suggestionGrad++) {
          this.gradeSuggestions.push(this.gradeValueToText(suggestionGrad))
        }
      }
      this.data.level_color = level.color
      this.data.level_lenght = gymLevel.levels.length
      if (this.submitMethode === 'post') {
        this.data.points = level.default_point
      }
      this.showPoint = this.data.points !== undefined && this.data.points !== null
    },

    getGymLevels () {
      this.loadingLevels = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gymSector.gym.id}/gym_levels`, {
          average_for_sector_id: this.gymSector.id
        })
        .then((resp) => {
          this.gymLevels = {
            sport_climbing: null,
            bouldering: null,
            pan: null
          }
          for (const level of resp.data) {
            this.gymLevels[level.climbing_type] = level
          }
        }).finally(() => {
          this.loadingLevels = false
        })
    },

    changePoint () {
      if (this.showPoint === false) {
        this.data.points = null
      }
    }
  }
}
</script>
