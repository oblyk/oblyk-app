<template>
  <v-form @submit.prevent="submit()">
    <!-- Ascent status -->
    <ascent-status-input
      v-model="data.ascent_status"
      :with-sent="isEditingForm()"
      :with-repetition="repetition"
    />

    <!-- Released at -->
    <date-picker-input
      v-model="data.released_at"
      :required="true"
      :icon="mdiCalendar"
      :label="$t('models.ascentGymRoute.released_at')"
    />

    <!-- Real favorite -->
    <div class="border --current-color-border rounded mb-7 px-3 py-1 d-flex align-center">
      <like-btn
        ref="btnLike"
        class="vertical-align-sub"
        :likeable-id="sprayWallRoute.id"
        likeable-type="SprayWallRoute"
        :small="false"
        icon
        @click.stop=""
      />
      <strong
        class="hoverable ml-1"
        @click="$refs.btnLike.likeOrUnlike()"
      >
        {{ $t('components.like.isRealFavorite') }}
        {{ iLikeIt ? '!' : '?' }}
      </strong>
    </div>

    <!-- Grade for me -->
    <div v-if="data.min_grade_text">
      <v-text-field
        v-model="data.min_grade_text"
        variant="outlined"
        class="required-field"
        required
        persistent-hint
        label="Cotation selon moi"
        :hint="`Proposé ${sprayWallRoute.min_grade_text} par ${sprayWallRoute.user.first_name}`"
      />
    </div>
    <v-input v-if="data.gym_grade_level">
      <fieldset class="full-width custom-fieldset border rounded mt-n1 pb-2 px-2">
        <legend class="v-label custom-fieldset-label">
          Le niveau selon moi
        </legend>
        <v-progress-linear
          v-if="loadingLevels"
          indeterminate
          color="deep-purple-accent-3"
        />
        <div v-else class="mt-2">
          <gym-route-level-dot-input
            v-model="data.gym_grade_level"
            :levels="gymLevels.spray_wall"
            :change-callback="() => { return false }"
          />
          <gym-route-sub-level-input
            v-model="data.gym_grade_sub_level"
            :gym-levels="gymLevels"
            hide-details
            climbing-type="spray_wall"
          />
        </div>
      </fieldset>
    </v-input>

    <v-textarea
      v-if="data.ascent_comment"
      v-model="data.ascent_comment.body"
      variant="outlined"
      hide-details
      :label="$t('models.ascentGymRoute.comment')"
    />

    <v-checkbox
      v-model="privateComment"
      :label="$t('actions.addPrivateComment')"
    />

    <v-textarea
      v-if="privateComment"
      v-model="data.comment"
      variant="outlined"
      hide-details
      :label="$t('models.ascentGymRoute.private_comment')"
    />

    <required-explained class="mt-2" />

    <v-sheet
      style="position: sticky; bottom: 0"
      class="d-flex py-4"
      :class="$vuetify.display.mobile ? 'border-top' : null"
    >
      <v-btn
        variant="text"
        @click.prevent="closeDialogCallback()"
      >
        {{ $t('actions.close') }}
      </v-btn>
      <v-btn
        :loading="submitOverlay"
        color="deep-purple-accent-3"
        class="ml-auto"
        elevation="0"
        @click="submit()"
      >
        {{ isEditingForm() ? $t('actions.edit') : $t('actions.add') }}
      </v-btn>
    </v-sheet>
  </v-form>
</template>

<script>
import { mdiCalendar } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import { DateHelpers } from '@/mixins/DateHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import AscentStatusInput from '@/components/forms/AscentStatusInput'
import DatePickerInput from '@/components/forms/DatePickerInput'
import LikeBtn from '~/components/forms/LikeBtn'
import RequiredExplained from '~/components/forms/RequiredExplained'
import GymRouteLevelDotInput from '~/components/forms/GymRouteLevelDotInput'
import GymRouteSubLevelInput from '~/components/forms/GymRouteSubLevelInput'
import { mapStores } from 'pinia'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'
import { useLikesStore } from '~/stores/likes'

export default {
  name: 'AscentSprayWallRouteForm',
  components: {
    GymRouteSubLevelInput,
    GymRouteLevelDotInput,
    RequiredExplained,
    LikeBtn,
    DatePickerInput,
    AscentStatusInput
  },
  mixins: [
    FormHelpers,
    DateHelpers
  ],
  props: {
    sprayWallRoute: {
      type: Object,
      required: true
    },
    ascentSprayWallRoute: {
      type: Object,
      default: null
    },
    callback: {
      type: Function,
      default: null
    },
    defaultAscentStatus: {
      type: String,
      default: 'red_point'
    },
    repetition: {
      type: Boolean,
      default: false
    },
    closeDialogCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiCalendar
    }
  },

  data () {
    return {
      loadingLevels: true,
      gymLevels: {
        sport_climbing: null,
        bouldering: null,
        pan: null,
        spray_wall: null
      },
      privateComment: this.ascentSprayWallRoute && this.ascentSprayWallRoute.comment,
      data: {
        id: this.ascentSprayWallRoute?.id,
        ascent_status: this.ascentSprayWallRoute?.ascent_status || this.defaultAscentStatus,
        gym_grade_level: this.ascentSprayWallRoute?.gym_grade_level || this.sprayWallRoute.level_index,
        gym_grade_sub_level: this.ascentSprayWallRoute?.gym_grade_sub_level || this.sprayWallRoute.sub_level,
        min_grade_text: this.ascentSprayWallRoute?.min_grade_text || this.sprayWallRoute.grade_text,
        released_at: this.ascentSprayWallRoute?.released_at || this.ISODateToday(),
        spray_wall_route_id: this.ascentSprayWallRoute?.spray_wall_route_id || this.sprayWallRoute.id,
        comment: this.ascentSprayWallRoute?.comment,
        ascent_comment: this.ascentSprayWallRoute?.ascent_comment || { body: null }
      }
    }
  },

  computed: {
    ...mapStores(useAscentsPusherStore, useLikesStore),

    iLikeIt () {
      return this.likesStore.storedLikes.SprayWallRoute?.includes(this.sprayWallRoute.id)
    }
  },

  mounted () {
    this.getGymLevels()
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/ascent_spray_wall_routes/${this.ascentSprayWallRoute.id}`, { ascent_spray_wall_route: this.data })
        : new OblykApi(this.$axios, this.$auth).post('/ascent_spray_wall_routes', { ascent_spray_wall_route: this.data })
      promise
        .then((resp) => {
          this.ascentsPusherStore.updateSprayWallRouteAscents(resp.data)
          if (this.callback) {
            this.callback()
          } else {
            this.$router.push(this.sprayWallRoute.app_path)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'ascentSprayWallRoute')
        })
        .then(() => {
          this.submitOverlay = false
        })
    },

    getGymLevels () {
      this.loadingLevels = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.sprayWallRoute.spray_wall.gym.id}/gym_levels`)
        .then((resp) => {
          this.gymLevels = {
            sport_climbing: null,
            bouldering: null,
            pan: null,
            spray_wall: null
          }
          for (const level of resp.data) {
            this.gymLevels[level.climbing_type] = level
          }
        }).finally(() => {
          this.loadingLevels = false
        })
    }
  }
}
</script>
