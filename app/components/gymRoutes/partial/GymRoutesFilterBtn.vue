<template>
  <div>
    <v-btn
      variant="text"
      size="small"
      :color="active ? 'indoor' : null"
      class="rounded-pill"
      :class="active ? 'v-btn--active' : ''"
      @click="openModal"
    >
      {{ $t('common.filters') }}
      <v-icon
        end
        size="small"
        :color="active ? 'indoor' : null"
      >
        {{ mdiFilter }}
      </v-icon>
    </v-btn>

    <v-dialog
      v-model="filterModal"
      max-width="500"
    >
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon size="md" start>
            {{ mdiFilter }}
          </v-icon>
          {{ $t('actions.filter') }}
        </v-card-title>
        <v-card-text>
          <p class="mb-2">
            {{ $t('components.gymAdmin.styles') }}
          </p>
          <v-skeleton-loader v-if="loadingStyle" type="chip" />
          <div
            v-else
            class="mx-n1"
          >
            <v-chip
              v-for="(styleCount, style) in styles"
              :key="`style-index-${style}`"
              variant="tonal"
              style="margin: 2px"
              @click="pushStyleFilter(style)"
            >
              <v-icon start>
                {{ MC_ClimbingStylesByStyle[style].icon }}
              </v-icon>
              {{ MC_ClimbingStylesByStyle[style].text }}
              <v-avatar
                end
                class="back-app-color"
              >
                {{ styleCount }}
              </v-avatar>
            </v-chip>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-btn
            variant="text"
            @click="closeModal"
          >
            {{ $t('actions.close') }}
          </v-btn>
          <v-btn
            elevation="0"
            class="ml-auto"
            color="primary"
            @click="closeModal"
          >
            {{ $t('actions.ok') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { mdiFilter } from '@mdi/js'
import { ClimbingStylesMixin } from '~/mixins/ClimbingStylesMixin'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymRoutesFilterBtn',
  mixins: [ClimbingStylesMixin],
  props: {
    gym: {
      type: Object,
      required: true
    },
    gymSpace: {
      type: Object,
      default: null
    },
    filterCallback: {
      type: Function,
      required: true
    },
    active: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiFilter
    }
  },

  data () {
    return {
      filterModal: false,
      loadingStyle: true,
      styles: null
    }
  },

  methods: {
    openModal () {
      if (this.styles === null) {
        this.getRoutesByStyles()
      } else {
        this.loadingStyle = false
      }
      this.filterModal = true
    },

    closeModal () {
      this.filterModal = false
    },

    getRoutesByStyles () {
      this.loadingStyle = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.gym.id}/routes_by_styles`, { gym_space_id: this.gymSpace?.id })
        .then((resp) => {
          this.styles = resp.data
        })
        .finally(() => {
          this.loadingStyle = false
        })
    },

    pushStyleFilter (style) {
      this.filterCallback(
        {
          type: 'style',
          value: style,
          text: this.MC_ClimbingStylesByStyle[style].text,
          icon: this.MC_ClimbingStylesByStyle[style].icon
        }
      )
      this.filterModal = false
    }
  }
}
</script>
