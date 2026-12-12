<template>
  <div
    v-if="crag"
    class="crag-preview px-3"
  >
    <!-- Photo principale (ou carte statique si le site n'a pas de photo) : un clic l'affiche en entier -->
    <v-img
      class="rounded crag-preview-picture"
      :class="{ '--expanded': pictureExpanded }"
      :height="pictureExpanded ? undefined : 250"
      :src="imageVariant(crag.attachments.cover, { fit: 'scale-down', width: 1080, height: 1080 })"
      :alt="crag.name"
      :cover="!pictureExpanded"
      @click="pictureExpanded = !pictureExpanded"
    >
      <v-btn
        class="crag-preview-open-btn"
        :to="crag.app_path"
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

    <!-- Nom et localisation -->
    <h2 class="text-headline-medium font-weight-bold mt-3">
      {{ crag.name }}
    </h2>
    <p class="text-medium-emphasis text-truncate">
      {{ [crag.city, crag.region, crag.country].filter(Boolean).join(', ') }}
    </p>

    <!-- Informations -->
    <v-sheet
      class="border rounded pa-3 mt-4"
    >
      <v-row>
        <!-- Climbing type -->
        <v-col cols="12" sm="6">
          <description-line
            :icon="mdiTerrain"
            :item-title="$t('models.crag.climbing_types')"
          >
            <template #content>
              <climbing-style-crag-chips :crag="crag" />
            </template>
          </description-line>
        </v-col>

        <!-- Lines -->
        <v-col cols="12" sm="6">
          <description-line
            :icon="mdiSourceBranch"
            :item-title="$t('components.crag.lines')"
          >
            <template #content>
              <span
                v-if="crag.routes_figures.route_count > 0"
                class="text-lowercase"
              >
                <strong>{{ crag.routes_figures.route_count }}</strong> {{ $t('components.crag.lines') }}
                <span
                  v-html="$t('components.crag.rangingFrom', {
                    min: crag.routes_figures.grade.min_text,
                    max: crag.routes_figures.grade.max_text
                  })"
                />
              </span>
              <span
                v-else
                class="text-disabled"
              >
                {{ $t('common.noInformation') }}
              </span>
            </template>
          </description-line>
        </v-col>

        <!-- Orientations -->
        <v-col cols="6">
          <description-line
            :icon="mdiCompass"
            :item-title="$t('components.crag.orientations')"
          >
            <template #content>
              <compass
                size="1.4em"
                :orientations="crag.orientations"
                class="mr-2 vertical-align-sub"
              />
              <span
                v-if="crag.orientations.length === 0"
                class="text-disabled"
              >
                {{ $t('common.noInformation') }}
              </span>
              <strong v-else-if="crag.orientations.length < 8">
                {{ crag.orientations.map(orientation => $t(`models.crag.${orientation}`)).join(', ') }}
              </strong>
              <strong v-else>
                {{ $t('models.orientations.all') }}
              </strong>
            </template>
          </description-line>
        </v-col>

        <!-- Elevation -->
        <v-col cols="6">
          <description-line
            :icon="mdiArrowExpandUp"
            :item-title="$t('components.crag.elevation')"
            :item-value="crag.elevation ? `${parseInt(crag.elevation)} ${$t('common.meters')}` : null"
          />
        </v-col>

        <!-- Rocks -->
        <v-col cols="6">
          <description-line
            :icon="mdiDiamond"
            :item-title="$t('models.crag.rocks')"
            :item-value="crag.rocks.map(rock => $t(`models.rocks.${rock}`)).join(', ') || null"
          />
        </v-col>

        <!-- Seasons -->
        <v-col cols="6">
          <description-line
            :icon="mdiLeafMaple"
            :item-title="$t('models.crag.seasons')"
          >
            <template #content>
              <seasons :seasons="crag.seasons" />
            </template>
          </description-line>
        </v-col>

        <!-- Rain -->
        <v-col cols="6">
          <description-line
            :icon="mdiWeatherPouring"
            :item-title="$t('models.crag.rain')"
            :item-value="crag.rain ? $t(`models.rains.${crag.rain}`) : null"
          />
        </v-col>

        <!-- Walking time -->
        <v-col cols="6">
          <description-line
            :icon="mdiWalk"
            :item-title="$t('components.crag.walkingTime')"
            :item-value="walkingTime"
          />
        </v-col>
      </v-row>
    </v-sheet>

    <!-- Graphique des cotations -->
    <div
      v-if="figures"
      class="mt-4"
    >
      <h3 class="text-title-large font-weight-bold mb-2">
        <v-icon start color="primary">
          {{ mdiChartBar }}
        </v-icon>
        {{ $t('components.crag.gradesAndLevels') }}
      </h3>
      <locality-grade-chart
        :data="figures"
        height-class="height-250"
        :screen-shot-title="`Cotation ${crag.name}`"
      />
    </div>
  </div>
</template>

<script>
import {
  mdiArrowRight,
  mdiTerrain,
  mdiSourceBranch,
  mdiCompass,
  mdiArrowExpandUp,
  mdiDiamond,
  mdiLeafMaple,
  mdiWeatherPouring,
  mdiWalk,
  mdiChartBar
} from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import DescriptionLine from '~/components/ui/DescriptionLine'
import Compass from '~/components/ui/Compass'
import Seasons from '~/components/ui/Seasons'
import ClimbingStyleCragChips from '~/components/crags/ClimbingStyleCragChips'
import LocalityGradeChart from '~/components/localities/charts/LocalityGradeChart'

// Contenu de l'aperçu d'un site (?preview_dialog=crag:<id>), affiché par PreviewDialog.
// Charge le site puis émet `loaded` (ou `error`) pour que PreviewDialog retire son logo de chargement.
// Le graphique des cotations est chargé ensuite : la feuille suit l'agrandissement de son contenu.
export default {
  name: 'CragPreview',
  components: {
    DescriptionLine,
    Compass,
    Seasons,
    ClimbingStyleCragChips,
    LocalityGradeChart
  },
  mixins: [ImageVariantHelpers],

  props: {
    cragId: {
      type: [String, Number],
      required: true
    }
  },

  emits: ['loaded', 'error'],

  setup () {
    return {
      mdiArrowRight,
      mdiTerrain,
      mdiSourceBranch,
      mdiCompass,
      mdiArrowExpandUp,
      mdiDiamond,
      mdiLeafMaple,
      mdiWeatherPouring,
      mdiWalk,
      mdiChartBar
    }
  },

  data () {
    return {
      crag: null,
      figures: null,
      pictureExpanded: false
    }
  },

  computed: {
    walkingTime () {
      const { min_time: min, max_time: max } = this.crag.approaches
      if (min === null || min === undefined) { return null }
      if (min === max) {
        return this.$t('components.crag.walkingTimeValue', { time: min })
      }
      return this.$t('components.crag.walkingTimeRange', { min, max })
    }
  },

  mounted () {
    this.getCrag()
  },

  methods: {
    getCrag () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.cragId}`)
        .then((resp) => {
          this.crag = resp.data
          this.$emit('loaded')
          if (this.crag.routes_figures.route_count > 0) {
            this.getFigures()
          }
        })
        .catch((err) => {
          this.$emit('error', err)
        })
    },

    getFigures () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/route_figures`)
        .then((resp) => {
          this.figures = resp.data
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.crag-preview {
  .crag-preview-picture {
    cursor: zoom-in;
    &.--expanded {
      cursor: zoom-out;
    }
  }
  .crag-preview-open-btn {
    position: absolute;
    top: 10px;
    right: 10px;
  }
}
</style>
