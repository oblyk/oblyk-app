<template>
  <div class="d-flex mb-2 back-app-color rounded pa-1 align-center">
    <div style="min-width: 72px">
      <gym-route-avatar :gym-route="gymRoute" />
    </div>
    <div class="ml-1 flex-grow-1">
      <div class="d-flex mb-1">
        <like-btn
          :likeable-id="gymRoute.id"
          likeable-type="GymRoute"
          :small="false"
          icon
        />
        <div class="rounded-pill sheet-background-color mx-1">
          <v-menu>
            <template #activator="{ props }">
              <v-btn
                icon
                variant="text"
                v-bind="props"
              >
                <v-icon>
                  {{ ascentStatusIcons[ascent.ascent_status] }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item
                v-for="(status, statusIndex) in statusListForRoutes()"
                :key="`status-index-${statusIndex}-${ascent.gym_route_id}`"
                @click="setAscentStatus(status)"
              >
                <template #prepend>
                  <v-icon>
                    {{ ascentStatusIcons[status] }}
                  </v-icon>
                </template>
                <v-list-item-title>
                  {{ $t(`models.ascentStatus.${status}`) }}
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </div>
        <div
          v-if="gymRoute.climbing_type === 'sport_climbing'"
          class="rounded-pill sheet-background-color mx-1"
        >
          <v-menu>
            <template #activator="{ props }">
              <v-btn
                icon
                variant="text"
                v-bind="props"
              >
                <v-icon>
                  {{ ropingStatusIcons[ascent.roping_status] }}
                </v-icon>
              </v-btn>
            </template>
            <v-list>
              <v-list-item
                v-for="(status, statusIndex) in ['lead_climb', 'top_rope']"
                :key="`roping-index-${statusIndex}-${ascent.gym_route_id}`"
                @click="setRopingStatus(status)"
              >
                <template #prepend>
                  <v-icon>
                    {{ ropingStatusIcons[status] }}
                  </v-icon>
                </template>
                <v-list-item-title>
                  {{ $t(`models.ropingStatus.${status}`) }}
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </div>
        <div class="rounded-pill sheet-background-color">
          <v-btn
            icon
            :variant="ascent.hardness_status === 'easy_for_the_grade' ? 'outlined' : undefined"
            color="#743ad5"
            @click="setHardnessStatus('easy_for_the_grade')"
          >
            😎
          </v-btn>
          <v-btn
            icon
            :variant="ascent.hardness_status === 'this_grade_is_accurate' ? 'outlined' : undefined"
            color="#743ad5"
            @click="setHardnessStatus('this_grade_is_accurate')"
          >
            👌
          </v-btn>
          <v-btn
            icon
            :variant="ascent.hardness_status === 'sandbagged' ? 'outlined' : undefined"
            color="#743ad5"
            @click="setHardnessStatus('sandbagged')"
          >
            🥵
          </v-btn>
        </div>
      </div>
      <v-textarea
        v-model="ascent.ascent_comment.body"
        rows="1"
        density="compact"
        :label="$t('components.ascentCragRoute.myCommentaire')"
        variant="outlined"
        hide-details
        @update:model-value="emit()"
      />
    </div>
  </div>
</template>
<script>
import { mdiClose, mdiAutorenew, mdiEye, mdiFlash, mdiRecordCircle } from '@mdi/js'
import { oblykRopingStatusLeadClimb, oblykRopingStatusTopRope } from '~/assets/oblyk-icons'
import GymRouteAvatar from '~/components/gymRoutes/GymRouteAvatar'
import LikeBtn from '~/components/forms/LikeBtn'

export default {
  name: 'AscentGymMultiCheckItem',
  components: {
    LikeBtn,
    GymRouteAvatar
  },
  props: {
    modelValue: {
      type: Object,
      required: true
    },
    repetitionRouteIds: {
      type: Array,
      required: true
    },
    gymRoute: {
      type: Object,
      required: true
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiClose
    }
  },

  data () {
    return {
      ascent: this.modelValue,

      ascentStatusIcons: {
        red_point: mdiRecordCircle,
        flash: mdiFlash,
        onsight: mdiEye,
        repetition: mdiAutorenew
      },

      ropingStatusIcons: {
        lead_climb: oblykRopingStatusLeadClimb,
        top_rope: oblykRopingStatusTopRope
      }
    }
  },

  methods: {
    statusListForRoutes () {
      if (this.repetitionRouteIds.includes(this.ascent.gym_route_id)) {
        return ['repetition']
      } else {
        return ['red_point', 'flash', 'onsight']
      }
    },

    setHardnessStatus (hardnessStatus) {
      this.ascent.hardness_status = this.ascent.hardness_status !== hardnessStatus ? hardnessStatus : null
      this.emit()
    },

    setAscentStatus (status) {
      this.ascent.ascent_status = status
      this.emit()
    },

    setRopingStatus (roping) {
      this.ascent.roping_status = roping
      this.emit()
    },

    emit () {
      this.$emit('update:modelValue', this.ascent)
    }
  }
}
</script>
