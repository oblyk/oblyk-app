<template>
  <v-list-item
    color="primary"
    class="rounded-list-item border"
  >
    <template v-if="ascentGymRoute.color_system_line" #prepend>
      <v-avatar size="50">
        <v-icon
          size="30"
          :color="ascentGymRoute.color_system_line.hex_color"
        >
          {{ mdiCircle }}
        </v-icon>
      </v-avatar>
    </template>
    <template v-else #prepend>
      <v-avatar size="50" :style="`border: solid 4px ${gradeValueToColor(ascentGymRoute.max_grade_value)}`" class="text-headline-small">
        {{ ascentGymRoute.max_grade_text }}
      </v-avatar>
    </template>
      <v-list-item-title>
        {{ $t('common.count', { count: ascentGymRoute.quantity }, ascentGymRoute.quantity) }}
        <strong v-if="!ascentGymRoute.color_system_line">{{ ascentGymRoute.max_grade_text }}</strong>
        <strong v-if="ascentGymRoute.color_system_line">{{ hexColorToName(ascentGymRoute.color_system_line.hex_color) }}</strong>
        <span v-if="['red_point', 'flash', 'onsight'].includes(ascentGymRoute.ascent_status)">
          {{ $t('common.made') }}
        </span>
        {{ $t(`models.ascentStatus.${ascentGymRoute.ascent_status}`).toLowerCase() }}
        <ascent-gym-route-icon
          :gym-route="ascentGymRoute.gym_route"
          :ascent="ascentGymRoute"
        />
      </v-list-item-title>
      <v-list-item-subtitle>
        {{ $t(`models.climbs.${ascentGymRoute.climbing_type}`) }} · {{ ascentGymRoute.height }}m
      </v-list-item-subtitle>
    <template #append>
      <v-list-item-action>
        <v-menu>
          <template #activator="{ props }">
            <v-btn
              icon
              variant="text"
              v-bind="props"
            >
              <v-icon>
                {{ mdiDotsVertical }}
              </v-icon>
            </v-btn>
          </template>
          <v-list>
            <v-dialog
              v-model="editDialog"
              width="500"
            >
              <template #activator="{ props }">
                <v-list-item
                  v-bind="props"
                >
                  <template #prepend>
                    <v-icon>
                      {{ mdiPencil }}
                    </v-icon>
                  </template>
                  <v-list-item-title>
                    {{ $t('actions.edit') }}
                  </v-list-item-title>
                </v-list-item>
              </template>
              <v-card>
                <v-card-title>
                  {{ $t('components.ascentGymRoute.edit') }}
                </v-card-title>
                <v-card-text>
                  <ascent-gym-edit-form
                    :ascent-gym-route="ascentGymRoute"
                    :callback="edit"
                    :cancel-callback="closeEditMoral"
                  />
                </v-card-text>
              </v-card>
            </v-dialog>
            <v-divider />
            <v-list-item @click="deleteAscent">
              <template #prepend>
                <v-icon>
                  {{ mdiTrashCan }}
                </v-icon>
              </template>
              <v-list-item-title>
                {{ $t('actions.delete') }}
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </v-list-item-action>
    </template>
  </v-list-item>
</template>

<script>
import { mdiCircle, mdiTrashCan, mdiPencil, mdiDotsVertical } from '@mdi/js'
import { GradeMixin } from '~/mixins/GradeMixin'
import OblykApi from '~/services/oblyk-api/OblykApi'
import AscentGymEditForm from '~/components/ascentGymRoutes/forms/AscentGymEditForm'
import { HoldColorsHelpers } from '~/mixins/HoldColorsHelpers'
import AscentGymRouteIcon from '~/components/ascentGymRoutes/AscentGymRouteIcon'

export default {
  name: 'AscentGymRouteLine',
  components: { AscentGymRouteIcon, AscentGymEditForm },
  mixins: [GradeMixin, HoldColorsHelpers],
  props: {
    ascentGymRoute: {
      type: Object,
      required: true
    },
    deleteCallback: {
      type: Function,
      default: null
    },
    editCallback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiCircle,
      mdiTrashCan,
      mdiPencil,
      mdiDotsVertical
    }
  },

  data () {
    return {
      editDialog: false
    }
  },

  methods: {
    deleteAscent () {
      if (confirm(this.$t('common.areYouSurToDelete'))) {
        new OblykApi(this.$axios, this.$auth)
          .delete(`/ascent_gym_routes/${this.ascentGymRoute.id}`)
          .then(() => {
            this.deleteCallback()
          })
      }
    },

    closeEditMoral () {
      this.editDialog = false
    },

    edit () {
      this.editDialog = false
      this.editCallback()
    }
  }
}
</script>
