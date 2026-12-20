<template>
  <div class="remove-btn-active-before">
    <!-- Division -->
    <div v-if="contestStep.ranking_type === 'division' || contestStep.ranking_type === 'fixed_points'">
      <v-checkbox
        v-model="ascent"
        label="Fait !"
        hide-details
        color="indoor"
        class="mt-0"
        @update:model-value="submit"
      />
    </div>

    <!-- Attempts to top -->
    <div v-if="contestStep.ranking_type === 'attempts_to_top'">
      <v-radio-group
        v-model="ascent"
        inline
        @update:model-value="submit"
      >
        <div
          v-for="attempt in 11"
          :key="`attempt-${attempt}`"
          class="pa-1"
        >
          <v-radio :value="attempt" />
          <div
            :style="`width: ${attempt === 11 ? 'auto' : 24}px;`"
            class="text-center"
          >
            {{ attempt === 11 ? '+ de 10' : attempt }}
          </div>
        </div>
      </v-radio-group>
    </div>

    <!-- Zone and top realised -->
    <div
      v-if="contestStep.ranking_type === 'zone_and_top_realised'"
      class="d-flex"
    >
      <v-checkbox
        v-model="ascent.zone_1_attempt"
        label="Zone faite"
        hide-details
        color="indoor"
        class="mr-7 mt-0"
        @update:model-value="submit"
      />
      <v-checkbox
        v-model="ascent.top_attempt"
        label="Top fait"
        hide-details
        color="indoor"
        class="mt-0"
        @update:model-value="submit"
      />
    </div>

    <!-- Division and zone -->
    <div
      v-if="contestStep.ranking_type === 'division_and_zone'"
      class="d-flex"
    >
      <v-checkbox
        v-if="contestRoute.additional_zone"
        v-model="ascent.zone_1_attempt"
        label="Zone faite"
        hide-details
        color="indoor"
        class="mr-5 mt-0"
        @update:model-value="submit"
      />
      <v-checkbox
        v-model="ascent.top_attempt"
        :label="contestRoute.additional_zone ? 'Top fait !' : 'Fait !'"
        hide-details
        color="indoor"
        class="mt-0"
        @update:model-value="submit"
      />
    </div>

    <!-- Division and attempts -->
    <div
      v-if="contestStep.ranking_type === 'division_and_attempt'"
      class="d-flex"
    >
      <v-checkbox
        v-model="ascent.realised"
        label="Fait !"
        hide-details
        color="indoor"
        class="mr-7 mt-0 align-self-center"
        @update:model-value="submit"
      />
      <v-text-field
        v-if="ascent.realised"
        v-model="ascent.top_attempt"
        label="Nombre d'essais fait"
        variant="outlined"
        hide-details
        color="indoor"
        type="number"
        class="ml-1"
        :rules="[rules.greatThanZero]"
        @update:model-value="submit"
      />
    </div>

    <!-- Attempts to one zone and top -->
    <div
      v-if="contestStep.ranking_type === 'attempts_to_one_zone_and_top'"
      class="d-flex"
    >
      <v-text-field
        v-model="ascent.zone_1_attempt"
        label="Nombre d'essais pour la zone"
        variant="outlined"
        hide-details
        color="indoor"
        type="number"
        class="mr-1"
        @update:model-value="submit"
      />
      <v-text-field
        v-model="ascent.top_attempt"
        label="Nombre d'essais pour le top"
        variant="outlined"
        hide-details
        color="indoor"
        type="number"
        class="ml-1"
        @update:model-value="submit"
      />
    </div>

    <!-- Highest hold -->
    <div
      v-if="showHighestHold()"
      class="d-flex"
    >
      <v-text-field
        v-model="ascent.hold_number"
        :label="`Prise atteinte / ${contestRoute.number_of_holds} prises`"
        variant="outlined"
        hide-details
        color="indoor"
        type="number"
        class="mr-4"
        style="max-width: 220px"
        min="0"
        :max="contestRoute.number_of_holds"
        :rules="[rules.greatOrEqualThanZero, rules.maxHoldNumber]"
        @blur="submit"
      />
      <v-checkbox
        v-if="contestStep.ranking_type === 'highest_hold'"
        v-model="ascent.hold_number_plus"
        label="+"
        hide-details
        color="indoor"
        class="mt-3"
        @update:model-value="submit"
      />
    </div>

    <!-- Times -->
    <div
      v-if="contestStep.ranking_type === 'best_times'"
      class="d-flex"
    >
      <v-text-field
        v-model="ascent.minutes"
        :label="$t('common.minute')"
        variant="filled"
        hide-details
        color="indoor"
        density="comfortable"
        rounded="te-0"
        type="number"
        :rules="[rules.minutesOrHours]"
        @update:model-value="submit"
      />
      <v-text-field
        v-model="ascent.secondes"
        :label="$t('common.second')"
        variant="filled"
        hide-details
        color="indoor"
        density="comfortable"
        rounded="0"
        type="number"
        :rules="[rules.minutesOrHours]"
        @update:model-value="submit"
      />
      <v-text-field
        v-model="ascent.milliseconds"
        :label="$t('common.millisecond')"
        variant="filled"
        hide-details
        color="indoor"
        density="comfortable"
        rounded="ts-0"
        type="number"
        :rules="[rules.milliseconds]"
        @update:model-value="submit"
      />
    </div>
  </div>
</template>

<script>
export default {
  name: 'ContestRouteAscentForm',

  props: {
    modelValue: {
      type: Object,
      default: null
    },
    contest: {
      type: Object,
      required: true
    },
    contestRoute: {
      type: Object,
      required: true
    },
    contestStep: {
      type: Object,
      required: true
    },
    participantToken: {
      type: String,
      required: true
    }
  },

  emits: ['update:modelValue'],

  data () {
    return {
      ascent: this.setAscentValue(),
      previousNumberOfHold: null,
      rules: {
        greatOrEqualThanZero: value => value >= 0 || 'Doit être supérieur à 0',
        greatThanZero: value => value >= 1 || 'Doit être supérieur à 1',
        minutesOrHours: value => (value >= 0 && value <= 59) || 'Doit être compris entre 0 et 59',
        milliseconds: value => (value >= 0 && value <= 999) || 'Doit être compris entre 0 et 999',
        maxHoldNumber: value => (value <= this.contestRoute.number_of_holds) || `Doit être inférieur à ${this.contestRoute.number_of_holds}`
      }
    }
  },

  methods: {
    setAscentValue () {
      if (this.contestRoute.ascent) {
        // If contest route is registered
        if (['division', 'fixed_points'].includes(this.contestStep.ranking_type)) {
          return this.contestRoute.ascent.realised
        } else if (this.contestStep.ranking_type === 'attempts_to_top') {
          return this.contestRoute.ascent.top_attempt
        } else if (this.contestStep.ranking_type === 'attempts_to_one_zone_and_top') {
          return {
            top_attempt: this.contestRoute.ascent.top_attempt,
            zone_1_attempt: this.contestRoute.ascent.zone_1_attempt
          }
        } else if (['zone_and_top_realised', 'division_and_zone'].includes(this.contestStep.ranking_type)) {
          return {
            top_attempt: this.contestRoute.ascent.top_attempt === 1,
            zone_1_attempt: this.contestRoute.ascent.zone_1_attempt === 1
          }
        } else if (['division_and_attempt'].includes(this.contestStep.ranking_type)) {
          return {
            realised: this.contestRoute.ascent.realised,
            top_attempt: this.contestRoute.ascent.realised ? this.contestRoute.ascent.top_attempt : 1
          }
        } else if (this.contestStep.ranking_type === 'highest_hold') {
          return {
            hold_number: this.contestRoute.ascent.hold_number,
            hold_number_plus: this.contestRoute.ascent.hold_number_plus
          }
        } else if (this.contestStep.ranking_type === 'point_relative_to_highest_hold') {
          return {
            hold_number: this.contestRoute.ascent.hold_number
          }
        } else if (this.contestStep.ranking_type === 'best_times') {
          const time = new Date(this.contestRoute.ascent.ascent_time)
          return {
            minutes: time.getMinutes(),
            secondes: time.getSeconds(),
            milliseconds: time.getMilliseconds()
          }
        } else {
          return null
        }
      } else if (this.contestStep.ranking_type === 'attempts_to_one_zone_and_top') {
        // If contest route is not registered
        return {
          top_attempt: null,
          zone_1_attempt: null
        }
      } else if (['zone_and_top_realised', 'division_and_zone'].includes(this.contestStep.ranking_type)) {
        return {
          top_attempt: false,
          zone_1_attempt: false
        }
      } else if (['division_and_attempt'].includes(this.contestStep.ranking_type)) {
        return {
          realised: false,
          top_attempt: 1
        }
      } else if (this.contestStep.ranking_type === 'highest_hold') {
        return {
          hold_number: null,
          hold_number_plus: false
        }
      } else if (this.contestStep.ranking_type === 'point_relative_to_highest_hold') {
        return {
          hold_number: null
        }
      } else if (this.contestStep.ranking_type === 'best_times') {
        return {
          minutes: 0,
          secondes: 0,
          milliseconds: 0
        }
      } else {
        return null
      }
    },

    submit () {
      const data = {
        gym_id: this.contest.gym_id,
        contest_id: this.contest.id,
        contest_route_id: this.contestRoute.id,
        contest_participant_token: this.participantToken
      }

      if (['division', 'fixed_points'].includes(this.contestStep.ranking_type)) {
        data.realised = this.ascent
      }

      if (this.contestStep.ranking_type === 'attempts_to_top') {
        data.top_attempt = this.ascent
      }

      if (this.contestStep.ranking_type === 'division_and_attempt') {
        data.realised = this.ascent.realised
        data.top_attempt = this.ascent.realised ? this.ascent.top_attempt : null
      }

      if (this.contestStep.ranking_type === 'attempts_to_one_zone_and_top') {
        data.top_attempt = this.ascent.top_attempt
        data.zone_1_attempt = this.ascent.zone_1_attempt
      }

      if (['zone_and_top_realised', 'division_and_zone'].includes(this.contestStep.ranking_type)) {
        data.top_attempt = this.ascent.top_attempt ? 1 : null
        data.zone_1_attempt = this.ascent.zone_1_attempt ? 1 : null
      }

      if (this.contestStep.ranking_type === 'highest_hold') {
        if ((this.ascent.hold_number || 0) > this.contestRoute.number_of_holds) {
          this.ascent.hold_number = this.contestRoute.number_of_holds
        }
        if (this.ascent.hold_number !== null && this.ascent.hold_number < 0) {
          this.ascent.hold_number = null
        }
        data.hold_number = this.ascent.hold_number
        data.hold_number_plus = this.ascent.hold_number_plus
        if (this.previousNumberOfHold === this.ascent.hold_number) {
          return false
        } else {
          this.previousNumberOfHold = this.ascent.hold_number
        }
      }

      if (this.contestStep.ranking_type === 'point_relative_to_highest_hold') {
        if ((this.ascent.hold_number || 0) > this.contestRoute.number_of_holds) {
          this.ascent.hold_number = this.contestRoute.number_of_holds
        }
        if (this.ascent.hold_number !== null && this.ascent.hold_number < 0) {
          this.ascent.hold_number = null
        }
        data.hold_number = this.ascent.hold_number
        if (this.previousNumberOfHold === this.ascent.hold_number) {
          return false
        } else {
          this.previousNumberOfHold = this.ascent.hold_number
        }
      }

      if (this.contestStep.ranking_type === 'best_times') {
        const minutes = `0${parseInt(this.ascent.minutes)}`.slice(-2)
        const secondes = `0${parseInt(this.ascent.secondes)}`.slice(-2)
        data.ascent_time = `00:${minutes}:${secondes}.${this.ascent.milliseconds}`
      }

      this.$emit('update:modelValue', data)
    },

    showHighestHold () {
      return ['highest_hold', 'point_relative_to_highest_hold'].includes(this.contestStep.ranking_type)
    }
  }
}
</script>
