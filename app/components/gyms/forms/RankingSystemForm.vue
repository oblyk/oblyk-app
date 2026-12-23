<template>
  <div>
    <v-row>
      <v-col cols="12" lg="4">
        <v-card class="full-height">
          <v-card-title class="pb-2 border-bottom">
            {{ $t(`models.climbs.sport_climbing`) }}
          </v-card-title>
          <v-card-text class="pt-4">
            <div v-if="levels.sport_climbing && levels.sport_climbing.enabled">
              <ranking-system-input
                v-model="data.sport_climbing_ranking"
                hide-details
                @update:model-value="changes = true"
              />
              <div
                v-if="data.sport_climbing_ranking"
                class="mt-4"
                v-html="$t(`models.rankingSystemExplain.${data.sport_climbing_ranking}`)"
              />
              <p
                v-else
                class="text-disabled text-center mt-5 mb-4"
              >
                {{ $t('components.gymRankingSystems.chooseSystem') }}
              </p>
              <div
                v-if="levels.sport_climbing && levels.sport_climbing.levels && data.sport_climbing_ranking === 'fixed_points'"
                class="mt-5 border-top pt-4"
              >
                <p class="mb-4">
                  {{ $t('components.gymRanking.giveDefaultPoints') }}
                </p>
                <div
                  v-for="(level, levelIndex) in levels.sport_climbing.levels"
                  :key="`level-index-bouldering-${levelIndex}`"
                  class="d-flex mb-2"
                >
                  <v-icon
                    size="large"
                    start
                    class="mt-1"
                    :color="level.color"
                  >
                    {{ mdiCircle }}
                  </v-icon>
                  <v-text-field
                    v-model="level.default_point"
                    variant="outlined"
                    label="point par defaut"
                    hide-details
                    density="compact"
                    type="number"
                    @update:model-value="changes = true"
                  />
                </div>
              </div>
              <div class="mt-4 pt-4 border-top">
                <h3 class="mb-2">
                  {{ $t('models.gym.ascents_multiplier') }}
                </h3>
                <p class="mb-4">
                  {{ $t('models.gym.ascents_multiplier_explain') }}
                </p>
                <v-text-field
                  v-model="data.ascents_multiplier.sport_climbing.onsight"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.onsight')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.sport_climbing.flash"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.flash')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.sport_climbing.red_point"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.red_point')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.sport_climbing.lead_climb"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ropingStatus.lead_climb')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.sport_climbing.top_rope"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ropingStatus.top_rope')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
              </div>
            </div>
            <p
              v-else
              class="text-disabled text-center mb-4"
            >
              {{ $t('components.levelAndGrades.climbingTypeDisabled', { gym: gym.name, type: $t(`models.climbs.sport_climbing`) }) }}<br>
              <nuxt-link :to="`${gym.app_paths.admin}/levels`">
                {{ $t('components.gymAdmin.levelsAndGardes') }}
              </nuxt-link>
            </p>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" lg="4">
        <v-card class="full-height">
          <v-card-title class="pb-2 border-bottom">
            {{ $t(`models.climbs.bouldering`) }}
          </v-card-title>
          <v-card-text class="pt-4">
            <div v-if="levels.bouldering && levels.bouldering.enabled">
              <ranking-system-input
                v-model="data.boulder_ranking"
                hide-details
                @update:model-value="changes = true"
              />
              <div
                v-if="data.boulder_ranking"
                class="mt-4"
                v-html="$t(`models.rankingSystemExplain.${data.boulder_ranking}`)"
              />
              <p
                v-else
                class="text-disabled text-center mt-5 mb-4"
              >
                {{ $t('components.gymRankingSystems.chooseSystem') }}
              </p>
              <div
                v-if="levels.bouldering && levels.bouldering.levels && data.boulder_ranking === 'fixed_points'"
                class="mt-5 border-top pt-4"
              >
                <p class="mb-4">
                  {{ $t('components.gymRanking.giveDefaultPoints') }}
                </p>
                <div
                  v-for="(level, levelIndex) in levels.bouldering.levels"
                  :key="`level-index-bouldering-${levelIndex}`"
                  class="d-flex mb-2"
                >
                  <v-icon
                    size="large"
                    start
                    class="mt-1"
                    :color="level.color"
                  >
                    {{ mdiCircle }}
                  </v-icon>
                  <v-text-field
                    v-model="level.default_point"
                    variant="outlined"
                    label="point par defaut"
                    hide-details
                    density="compact"
                    type="number"
                    @update:model-value="changes = true"
                  />
                </div>
              </div>
              <div class="mt-4 pt-4 border-top">
                <h3 class="mb-2">
                  {{ $t('models.gym.ascents_multiplier') }}
                </h3>
                <p class="mb-4">
                  {{ $t('models.gym.ascents_multiplier_explain') }}
                </p>
                <v-text-field
                  v-model="data.ascents_multiplier.bouldering.onsight"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.onsight')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.bouldering.flash"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.flash')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.bouldering.red_point"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.red_point')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
              </div>
            </div>
            <p
              v-else
              class="text-disabled text-center mb-4"
            >
              {{ $t('components.levelAndGrades.climbingTypeDisabled', { gym: gym.name, type: $t(`models.climbs.bouldering`) }) }}<br>
              <nuxt-link :to="`${gym.app_paths.admin}/levels`">
                {{ $t('components.gymAdmin.levelsAndGardes') }}
              </nuxt-link>
            </p>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" lg="4">
        <v-card class="full-height">
          <v-card-title class="pb-2 border-bottom">
            {{ $t(`models.climbs.pan`) }}
          </v-card-title>
          <v-card-text class="pt-4">
            <div v-if="levels.pan && levels.pan.enabled">
              <ranking-system-input
                v-model="data.pan_ranking"
                hide-details
                @update:model-value="changes = true"
              />
              <div
                v-if="data.pan_ranking"
                class="mt-4"
                v-html="$t(`models.rankingSystemExplain.${data.pan_ranking}`)"
              />
              <p
                v-else
                class="text-disabled text-center mt-5 mb-4"
              >
                {{ $t('components.gymRankingSystems.chooseSystem') }}
              </p>
              <div
                v-if="levels.pan && levels.pan.levels && data.pan_ranking === 'fixed_points'"
                class="mt-5 border-top pt-4"
              >
                <p class="mb-4">
                  {{ $t('components.gymRanking.giveDefaultPoints') }}
                </p>
                <div
                  v-for="(level, levelIndex) in levels.pan.levels"
                  :key="`level-index-bouldering-${levelIndex}`"
                  class="d-flex mb-2"
                >
                  <v-icon
                    size="large"
                    start
                    class="mt-1"
                    :color="level.color"
                  >
                    {{ mdiCircle }}
                  </v-icon>
                  <v-text-field
                    v-model="level.default_point"
                    variant="outlined"
                    label="point par defaut"
                    hide-details
                    density="compact"
                    type="number"
                    @update:model-value="changes = true"
                  />
                </div>
              </div>
              <div class="mt-4 pt-4 border-top">
                <h3 class="mb-2">
                  {{ $t('models.gym.ascents_multiplier') }}
                </h3>
                <p class="mb-4">
                  {{ $t('models.gym.ascents_multiplier_explain') }}
                </p>
                <v-text-field
                  v-model="data.ascents_multiplier.pan.onsight"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.onsight')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.pan.flash"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.flash')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
                <v-text-field
                  v-model="data.ascents_multiplier.pan.red_point"
                  density="compact"
                  variant="outlined"
                  :label="$t('models.ascentStatus.red_point')"
                  type="number"
                  step="0.1"
                  prefix="x"
                  @update:model-value="changes = true"
                />
              </div>
            </div>
            <p
              v-else
              class="text-disabled text-center mb-4"
            >
              {{ $t('components.levelAndGrades.climbingTypeDisabled', { gym: gym.name, type: $t(`models.climbs.pan`) }) }}<br>
              <nuxt-link :to="`${gym.app_paths.admin}/levels`">
                {{ $t('components.gymAdmin.levelsAndGardes') }}
              </nuxt-link>
            </p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <div class="text-right mt-4">
      <v-btn
        variant="text"
        size="small"
        @click="deleteRanking()"
      >
        {{ $t('components.gymRankingSystems.deleteSystem') }}
      </v-btn>
      <v-btn
        elevation="0"
        color="primary"
        :loading="saving"
        :disabled="!changes"
        @click="submit()"
      >
        {{ $t('actions.save') }}
      </v-btn>
    </div>
  </div>
</template>

<script>
import { mdiCircle } from '@mdi/js'
import RankingSystemInput from '~/components/forms/RankingSystemInput'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'RankingSystemForm',
  components: { RankingSystemInput },
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiCircle
    }
  },

  data () {
    return {
      saving: false,
      changes: false,
      levelChanges: false,
      loadingLevel: true,
      levels: {},
      data: {
        id: this.gym?.id,
        boulder_ranking: this.gym?.boulder_ranking,
        pan_ranking: this.gym?.pan_ranking,
        sport_climbing_ranking: this.gym?.sport_climbing_ranking,
        ascents_multiplier: this.gym?.ascents_multiplier
      }
    }
  },

  mounted () {
    this.getLevels()
  },

  methods: {
    submit () {
      this.saving = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.data.id}`, {
          gym: this.data
        })
        .then(() => {
          new OblykApi(this.$axios, this.$auth)
            .put(`/gyms/${this.gym.id}/gym_levels/update_all`, {
              gym_levels: {
                gym_id: this.gym.id,
                sport_climbing: this.levels.sport_climbing,
                bouldering: this.levels.bouldering,
                pan: this.levels.pan
              }
            })
            .finally(() => {
              this.saving = false
              this.changes = false
            })
        })
    },

    deleteRanking () {
      this.data.boulder_ranking = null
      this.data.pan_ranking = null
      this.data.sport_climbing_ranking = null
      this.saving = true
      new OblykApi(this.$axios, this.$auth)
        .put(`/gyms/${this.data.id}`, {
          gym: this.data
        })
        .finally(() => {
          this.saving = false
          this.changes = false
        })
    },

    getLevels () {
      this.loadingLevel = false
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/gym_levels`)
        .then((resp) => {
          this.levels = {
            bouldering: null,
            pan: null,
            sport_climbing: null
          }
          for (const level of resp.data) {
            this.levels[level.climbing_type] = level
          }
        })
        .finally(() => {
          this.loadingLevel = false
        })
    }
  }
}
</script>
