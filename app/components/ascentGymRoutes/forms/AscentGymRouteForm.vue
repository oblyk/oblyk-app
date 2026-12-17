<template>
  <v-form @submit.prevent="submit()">
    <!-- Ascent status -->
    <ascent-status-input
      v-model="data.ascent_status"
      :with-sent="isEditingForm()"
      :with-repetition="repetition"
      environment="indoor"
    />

    <!-- Roping status -->
    <roping-status-input
      v-if="gymRoute.climbing_type === 'sport_climbing'"
      v-model="data.roping_status"
      :multi-pith-roping-statuses="false"
      environment="indoor"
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
        :likeable-id="gymRoute.id"
        likeable-type="GymRoute"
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

    <!-- Hardness status -->
    <hardness-status-input
      v-if="gymRoute.sections.length === 1"
      v-model="data.hardness_status"
    />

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

    <!-- Sections choice -->
    <div
      v-if="gymRoute && gymRoute.sections.length > 1"
      class="mb-7"
    >
      <p class="text-title-small mb-4">
        {{ $t('components.ascentGymRoute.pitchMade') }} :
      </p>
      <div
        v-for="(section, index) in gymRoute.sections"
        :key="`section-${index}`"
      >
        <v-checkbox
          v-model="data.selected_sections"
          :label="`L.${index + 1} - ${section.grade}`"
          :value="index"
          hide-details
        />
      </div>
    </div>

    <required-explained />

    <div class="text-right">
      <v-btn
        color="indoor"
        variant="tonal"
        :loading="submitOverlay"
        @click="submit"
      >
        {{ isEditingForm() ? $t('actions.edit') : $t('actions.add') }}
      </v-btn>
    </div>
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
import HardnessStatusInput from '~/components/forms/HardnessStatusInput'
import RequiredExplained from '~/components/forms/RequiredExplained'
import RopingStatusInput from '~/components/forms/RopingStatusInput'
import { mapStores } from 'pinia'
import { useAscentsPusherStore } from '~/stores/ascentsPusher'
import { useLikesStore } from '~/stores/likes'

export default {
  name: 'AscentGymRouteForm',
  components: {
    RopingStatusInput,
    RequiredExplained,
    HardnessStatusInput,
    LikeBtn,
    DatePickerInput,
    AscentStatusInput
  },
  mixins: [
    FormHelpers,
    DateHelpers
  ],
  props: {
    gymRoute: {
      type: Object,
      required: true
    },
    ascentGymRoute: {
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
    }
  },

  setup () {
    return {
      mdiCalendar
    }
  },

  data () {
    return {
      privateComment: this.ascentGymRoute && this.ascentGymRoute.comment,
      data: {
        id: this.ascentGymRoute?.id,
        ascent_status: this.ascentGymRoute?.ascent_status || this.defaultAscentStatus,
        roping_status: this.ascentGymRoute?.roping_status || localStorage.getItem('defaultAscentGymRouteRopingStatus') || 'lead_climb',
        hardness_status: this.ascentGymRoute?.hardness_status,
        released_at: this.ascentGymRoute?.released_at || this.ISODateToday(),
        selected_sections: this.ascentGymRoute?.sections_done || this.gymRoute.sections.map((section, index) => index),
        gym_route_id: this.ascentGymRoute?.gym_route_id || this.gymRoute.id,
        note: this.ascentGymRoute?.note,
        comment: this.ascentGymRoute?.comment,
        ascent_comment: this.ascentGymRoute?.ascent_comment || { body: null }
      }
    }
  },

  computed: {
    ...mapStores(useAscentsPusherStore, useLikesStore),

    iLikeIt () {
      return this.likesStore.storedLikes.GymRoute?.includes(this.gymRoute.id)
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/ascent_gym_routes/${this.data.id}`, {
          ascent_gym_route: this.data
        })
        : new OblykApi(this.$axios, this.$auth).post('/ascent_gym_routes', {
          ascent_gym_route: this.data
        })
      this.$localforage.gymRoutes.removeItem(this.data.gym_route_id)
      promise
        .then((resp) => {
          localStorage.setItem('defaultAscentGymRouteRopingStatus', this.data.roping_status)
          this.ascentsPusherStore.updateGymAscents(resp.data)
          if (this.callback) {
            this.callback()
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'ascentGymRoute')
        })
        .then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
