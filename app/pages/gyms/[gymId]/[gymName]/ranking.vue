<template>
  <v-container v-if="gym">
    <v-img
      height="300px"
      :lazy-src="imageVariant(gym.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
      :src="imageVariant(gym.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
      :srcset="`
        ${imageVariant(gym.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })} 640w,
        ${imageVariant(gym.attachments.banner, { fit: 'scale-down', width: 1080, height: 1080 })} 960w,
        ${imageVariant(gym.attachments.banner, { fit: 'scale-down', width: 1920, height: 1920 })} 1200w`
      "
      gradient="to bottom, rgba(0, 0, 0, 0) 60%, rgba(0, 0, 0, 0.6) 100%"
      class="rounded align-end text-white"
      cover
    >
      <template #placeholder>
        <div class="gym-header-banner-spinner">
          <v-progress-circular
            indeterminate
            color="white"
          />
        </div>
      </template>
      <v-theme-provider theme="dark">
        <div class="pb-2 px-2 text-center">
          <h1 class="text-truncate">
            <v-avatar
              v-if="gym.attachments.logo.attached"
              class="mr-1"
            >
              <v-img :src="imageVariant(gym.attachments.logo, { fit: 'crop', width: 100, height: 100 })" cover />
            </v-avatar>
            {{ gym.name }}
          </h1>
          <p class="text-title-small mt-n1 mb-4">
            {{ $t('components.gymRanking.rank') }}
          </p>
        </div>
      </v-theme-provider>
    </v-img>

    <v-sheet
      class="rounded pa-3 mt-2"
      style="position: relative"
    >
      <v-row>
        <v-col>
          <v-select
            v-model="query.date"
            :items="dates"
            item-title="text"
            item-value="value"
            :label="$t('common.period')"
            variant="outlined"
            hide-details
            density="compact"
            @update:model-value="getRank()"
          />
        </v-col>
        <v-col>
          <v-select
            v-model="query.age"
            :items="ages"
            item-title="text"
            item-value="value"
            :label="$t('components.input.age')"
            variant="outlined"
            hide-details
            density="compact"
            @update:model-value="getRank()"
          />
        </v-col>
        <v-col>
          <v-select
            v-model="query.gender"
            :items="genders"
            item-title="text"
            item-value="value"
            :label="$t('components.input.genre')"
            variant="outlined"
            hide-details
            density="compact"
            @update:model-value="getRank()"
          />
        </v-col>
        <v-col v-if="climbingTypes.length > 2">
          <v-select
            v-model="query.climbingType"
            :items="climbingTypes"
            item-title="text"
            item-value="value"
            :label="$t('components.input.climbing_type')"
            variant="outlined"
            hide-details
            density="compact"
            @update:model-value="getRank()"
          />
        </v-col>
      </v-row>
    </v-sheet>

    <contest-up-coming
      v-if="gym.upcoming_contests.length > 0"
      :gym="gym"
      class="mt-4"
    />

    <!-- Load ranking -->
    <v-row
      v-if="loadingScore"
      class="mt-7"
    >
      <!-- First -->
      <v-col
        class="align-self-end order-1 order-md-2"
        cols="6"
        md="4"
      >
        <v-skeleton-loader type="avatar" width="50" class="mb-2 mx-auto" />
        <v-skeleton-loader type="text" width="70" class="mb-2 mx-auto" />
        <v-skeleton-loader type="text" width="110" class="mb-4 mx-auto" />
        <v-skeleton-loader type="image" height="150" />
      </v-col>

      <!-- Second -->
      <v-col
        class="align-self-end order-2 order-md-1"
        cols="6"
        md="4"
      >
        <v-skeleton-loader type="avatar" width="50" class="mb-2 mx-auto" />
        <v-skeleton-loader type="text" width="70" class="mb-2 mx-auto" />
        <v-skeleton-loader type="text" width="110" class="mb-4 mx-auto" />
        <v-skeleton-loader type="image" height="100" />
      </v-col>

      <!-- Third -->
      <v-col
        class="align-self-end order-3"
        cols="12"
        md="4"
      >
        <v-skeleton-loader type="avatar" width="50" class="mb-2 mx-auto" />
        <v-skeleton-loader type="text" width="70" class="mb-2 mx-auto" />
        <v-skeleton-loader type="text" width="110" class="mb-4 mx-auto" />
        <v-skeleton-loader type="image" height="70" />
      </v-col>
    </v-row>

    <div
      v-else
      class="mt-4"
    >
      <v-alert
        v-if="myScore"
        variant="tonal"
        :icon="mdiMedal"
        type="info"
      >
        <v-row class="align-center">
          <v-col class="grow">
            {{ $t('components.gymRanking.myRank', { count: myScore.rank }, myScore.rank) }}
          </v-col>
          <v-col class="shrink">
            <v-btn
              variant="text"
              size="small"
              color="blue"
              @click="goToRank(myScore.rank)"
            >
              {{ $t('actions.see') }}
            </v-btn>
          </v-col>
        </v-row>
      </v-alert>

      <v-table v-if="!loadingScore && scores.length > 0">
        <template #default>
          <tbody>
            <tr
              v-for="(score, scoreIndex) in scores"
              :id="`score-rank-${score.rank}`"
              :key="`score-index-${scoreIndex}`"
              :class="myScore && myScore.user.slug_name === score.user.slug_name ? 'text-blue' : null"
            >
              <td class="smallest-table-column text-center">
                <v-icon
                  v-if="score.rank <= 3"
                  :color="podiumIconAndColor[score.rank].color"
                >
                  {{ mdiMedal }}
                </v-icon>
                <strong v-else>
                  {{ score.rank }}
                </strong>
              </td>
              <td class="smallest-table-column px-0">
                <v-chip
                  class="pl-1"
                  :color="myScore && myScore.user.slug_name === score.user.slug_name ? 'blue-lighten-2' : null"
                  variant="flat"
                  @click="getAscents(score)"
                >
                  <v-avatar class="mr-2">
                    <v-img
                      :src="imageVariant(score.user.attachments.avatar, { fit: 'crop', width: 100, height: 100 })"
                      :alt="`avatar ${score.user.first_name}`"
                      cover
                    />
                  </v-avatar>
                  <strong>
                    {{ score.user.first_name }}
                  </strong>
                </v-chip>
              </td>
              <td class="px-1 py-1 text-no-wrap">
                <div
                  v-for="(chart, chartIndex) in score.charts"
                  :key="`chart-${chartIndex}`"
                  class="border rounded-sm pa-1 d-inline-block mr-1"
                  @click="getAscents(score, chart.climbing_type)"
                >
                  <sparkbar
                    :colors="chart.colors"
                    :data="chart.data"
                    :bar-width="7"
                    :gutter="2"
                    :height="40"
                    :title="$t(`models.climbs.${chart.climbing_type}`).toLowerCase()"
                    :title-color="$vuetify.theme.current.dark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)'"
                  />
                </div>
              </td>
              <td class="smallest-table-column">
                <strong>
                  {{ score.points.toLocaleString() }}
                </strong>
                <small>pts</small>
              </td>
            </tr>
          </tbody>
        </template>
      </v-table>

      <p
        v-else
        class="text-center text-disabled my-7"
      >
        {{ $t('components.gymRanking.noRank') }}
      </p>
    </div>

    <!-- Dialog for climber results -->
    <down-to-close-dialog
      ref="dialog"
      v-model="dialog"
      wait-signal
      environment="indoor"
    >
      <v-list-item v-if="ascentScoreAndUser">
        <template #prepend>
          <v-avatar>
            <v-avatar>
              <v-img
                :src="imageVariant(ascentScoreAndUser.user.attachments.avatar, { fit: 'crop', width: 100, height: 100 })"
                :alt="`avatar ${ascentScoreAndUser.user.first_name}`"
                cover
              />
            </v-avatar>
          </v-avatar>
        </template>
          <v-list-item-title>
            {{ ascentScoreAndUser.user.first_name }}
            <v-btn
              size="small"
              elevation="0"
              :to="`/climbers/${ascentScoreAndUser.user.slug_name}`"
            >
              {{ $t('actions.see') }}
            </v-btn>
          </v-list-item-title>
          <v-list-item-subtitle>
            {{ ascentScoreAndUser.points.toLocaleString() }} <small>points</small>
          </v-list-item-subtitle>
        <template #append>
          <v-list-item-action>
            <strong>
              {{ $t('components.gymRanking.rankNumber', { number: ascentScoreAndUser.rank }, ascentScoreAndUser.rank) }}
            </strong>
          </v-list-item-action>
        </template>
      </v-list-item>
      <v-chip-group
        v-if="climbingTabs.length > 1"
        v-model="ascentClimbingType"
        selected-class="bg-primary"
      >
        <v-chip
          v-for="climbingType in climbingTabs"
          :key="climbingType.value"
          :value="climbingType.value"
        >
          {{ climbingType.text }}
        </v-chip>
      </v-chip-group>
      <ascent-gym-route-points
        v-if="ascentScoreAndUser && ascentClimbingType"
        :date="query.date"
        :gym="gym"
        :score-and-user="ascentScoreAndUser"
        :climbing-type="ascentClimbingType"
        :signal-callback="dialogSignal"
      />
    </down-to-close-dialog>
  </v-container>
</template>

<script>
import { mdiMedal } from '@mdi/js'
import { DateHelpers } from '~/mixins/DateHelpers'
import { TextHelpers } from '~/mixins/TextHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import DownToCloseDialog from '~/components/ui/DownToCloseDialog'
import ContestUpComing from '~/components/gyms/ContestUpComing'
import Sparkbar from '~/components/ui/Sparkbar'
import AscentGymRoutePoints from '~/components/ascentGymRoutes/AscentGymRoutePoints'

export default {
  components: { AscentGymRoutePoints, Sparkbar, ContestUpComing, DownToCloseDialog },
  mixins: [DateHelpers, TextHelpers, ImageVariantHelpers],

  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiMedal
    }
  },

  data () {
    return {
      loadingScore: true,
      scores: [],
      podiumIconAndColor: {
        1: { color: 'amber' },
        2: { color: 'blue-grey' },
        3: { color: 'brown' }
      },
      dialog: false,
      ascentClimbingType: null,
      ascentScoreAndUser: null,
      myScore: null,
      query: {
        climbingType: 'all',
        gender: 'all',
        age: 'all',
        date: 'opened'
      },
      genders: [
        { text: this.$t('models.genres.males_and_females'), value: 'all' },
        { text: this.$t('models.genres.male'), value: 'male' },
        { text: this.$t('models.genres.female'), value: 'female' }
      ],
      ages: [
        { text: this.$t('models.ages.all'), value: 'all' },
        { text: this.$t('models.ages.U8'), value: 'U8' },
        { text: this.$t('models.ages.U10'), value: 'U10' },
        { text: this.$t('models.ages.U12'), value: 'U12' },
        { text: this.$t('models.ages.U14'), value: 'U14' },
        { text: this.$t('models.ages.U16'), value: 'U16' },
        { text: this.$t('models.ages.U18'), value: 'U18' },
        { text: this.$t('models.ages.U20'), value: 'U20' },
        { text: this.$t('models.ages.senior'), value: 'senior' },
        { text: this.$t('models.ages.A40'), value: 'A40' },
        { text: this.$t('models.ages.A50'), value: 'A50' },
        { text: this.$t('models.ages.A60'), value: 'A60' }
      ]
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.gym?.name }),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription', { name: this.gym?.name }) },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle', { name: this.gym?.name }) },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription', { name: this.gym?.name }) }
      ]
    }
  },

  computed: {
    dates () {
      const dates = [{ value: 'opened', text: this.$t('components.gymRanking.allOpenedRoutes') }]
      const date = this.today().startOf('month')
      dates.push({ value: date.toISO(), text: this.capitalize(this.humanizeDate(date, 'LLLL y')) })
      for (let i = 0; i < 5; i++) {
        const loopDate = date.minus({ months: i + 1 })
        dates.push({
          value: loopDate.toISO(), text: this.capitalize(this.humanizeDate(loopDate, 'LLLL y'))
        })
      }
      return dates
    },

    gymLevels () {
      const levels = {}
      for (const level in this.gym?.levels) {
        if (this.gym.levels[level].enabled && this.gym.levels[level].climbing_type !== 'spray_wall') {
          levels[level] = this.gym.levels[level]
        }
      }
      return levels
    },

    climbingTypes () {
      const types = [{ text: this.$t('common.allTypes'), value: 'all' }]
      for (const level in this.gymLevels) {
        types.push({ text: this.$t(`models.climbs.${this.gymLevels[level].climbing_type}`), value: this.gymLevels[level].climbing_type })
      }
      return types
    },

    climbingTabs () {
      const types = []
      for (const level in this.gymLevels) {
        types.push({ text: this.$t(`models.climbs.${this.gymLevels[level].climbing_type}`), value: this.gymLevels[level].climbing_type })
      }
      return types
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Le classement de {name}',
        metaDescription: "Voir le classement des grimpeurs et grimpeuses de la salle d'escalade {name}"
      },
      en: {
        metaTitle: "{name}'s ranking",
        metaDescription: 'See the ranking of climbers in the climbing gym {name}'
      }
    }
  },

  mounted () {
    this.getRank()
  },

  methods: {
    getRank () {
      this.scores = []
      this.loadingScore = true
      this.myScore = null
      const params = {
        climbing_type: this.query.climbingType,
        gender: this.query.gender,
        age: this.query.age
      }
      if (this.query.date !== 'opened') {
        params.start_date = this.toDateTime(this.query.date).startOf('month')
        params.end_date = this.toDateTime(this.query.date).endOf('month')
      }
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/ascent_scores`, params)
        .then((resp) => {
          for (const score of resp.data) {
            const scoreDate = {
              rank: score.rank,
              points: score.points,
              charts: score.charts,
              user: score.user
            }
            this.scores.push(scoreDate)

            // Store login user score
            if (this.myScore === null && this.$auth.loggedIn && this.$auth.user.slug_name === score.user.slug_name) {
              this.myScore = scoreDate
            }
          }
        })
        .finally(() => {
          this.loadingScore = false
        })
    },

    dialogSignal () {
      this.$refs.dialog.signal()
    },

    getAscents (scoreAndUser, climbingType = null) {
      if (climbingType === null) {
        this.ascentClimbingType = this.climbingTabs[0].value
      } else {
        this.ascentClimbingType = climbingType
      }
      this.ascentScoreAndUser = scoreAndUser
      this.dialog = true
      this.$refs.dialog.signal()
    },

    goToRank (rank) {
      const tr = document.getElementById(`score-rank-${rank}`)
      tr.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
}
</script>
