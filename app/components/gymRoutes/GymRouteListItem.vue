<template>
  <v-list-item
    :active="activeRoute"
    class="rounded-list-item gym-route-list-item pl-1"
    style="position: relative"
    :style="backgroundColor"
    :class="itemListClass"
    @touchstart="startLongPress"
    @click="openGymRoute"
    @mousedown="endLongPress"
    @mouseenter="onMouseEnter"
    @touchmove="endLongPress"
  >
    <!-- Background Ascent Icon -->
    <div
      v-if="MD_myAscentStatus"
      style="position: absolute; top: 5px; right: 5px; z-index: 0"
    >
      <span
        v-if="MD_myAscentRepetitionCount && MD_myAscentRepetitionCount > 0 && MD_myAscentStatus.value !== 'repetition'"
        class="d-inline-block"
        :style="`color: ${MM_myAscentColorBuilder(0.5)}; position: relative`"
      >
        <v-icon
          size="70"
          :color="MM_myAscentColorBuilder(0.4)"
        >
          {{ mdiSync }}
        </v-icon>
        <strong
          style="position: absolute; top: 39px; left: 47px; font-size: 1.4em"
        >
          x{{ MD_myAscentRepetitionCount }}
        </strong>
      </span>
      <v-icon
        v-if="MD_myAscentRopingStatus"
        size="70"
        :color="MM_myAscentColorBuilder(0.4)"
      >
        {{ MD_myAscentRopingStatus.icon }}
      </v-icon>
      <v-icon
        size="70"
        :color="MM_myAscentColorBuilder(0.4)"
      >
        {{ MD_myAscentStatus.icon }}
      </v-icon>
    </div>

    <!-- ACTIONS and route avatar (on the left) -->
    <template #prepend>
      <v-list-item-action
        v-if="multipleSelection"
        class="ml-2 mr-3"
      >
        <v-checkbox
          v-model="selected"
          hide-details
          :disabled="gymRoute.sections.length > 1"
          class="mt-0"
          color="indoor"
          @click.stop
        />
      </v-list-item-action>
      <v-avatar rounded size="72" variant="text" class="mr-2">
        <gym-route-avatar :gym-route="gymRoute" />
      </v-avatar>
    </template>

    <div style="position: relative">
      <v-list-item-title class="d-flex">
        <div class="mr-auto text-truncate">
          {{ gymRoute.name }}
        </div>
        <div class="pt-1 text-no-wrap">
          <gym-route-grade-and-point
            :gym-route="gymRoute"
            inline
          />
          <gym-route-sub-level
            v-if="gymRoute.sub_level"
            class="ml-1"
            :gym-route="gymRoute"
          />
        </div>
      </v-list-item-title>
      <v-list-item-subtitle class="d-flex">
        <div class="mr-auto">
          <small v-if="gymRoute.anchor_number" class="d-block">
            {{ $t('models.gymRoute.anchor_number') }}{{ gymRoute.anchor_number }}
          </small>
          <gym-route-climbing-simple-style-icons :gym-route="gymRoute" />
        </div>
        <div>
          <!-- Likes -->
          <strong v-if="gymRoute.likes_count && gymRoute.likes_count > 0">
            <v-icon
              class="vertical-align-text-bottom"
              color="red"
              size="small"
            >
              {{ mdiHeart }}
            </v-icon>
            {{ gymRoute.likes_count }}
          </strong>

          <!-- videos -->
          <strong
            v-if="gymRoute.videos_count || 0 !== 0"
            class="text-disabled"
          >
            <v-icon
              size="small"
              class="ml-2 text-disabled vertical-align-top"
            >
              {{ mdiPlayBox }}
            </v-icon>
            {{ gymRoute.videos_count || 0 }}
          </strong>

          <!-- comments -->
          <strong
            v-if="gymRoute.all_comments_count || 0 !== 0"
            class="text-disabled"
          >
            <v-icon
              size="small"
              class="ml-2 text-disabled"
            >
              {{ mdiComment }}
            </v-icon>
            {{ gymRoute.all_comments_count || 0 }}
          </strong>

          <!-- Ascents -->
          <strong
            v-if="gymRoute.ascents_count || 0 !== 0"
            class="text-disabled"
          >
            <v-icon
              size="small"
              class="ml-2 text-disabled"
            >
              {{ mdiCheckAll }}
            </v-icon>
            {{ gymRoute.ascents_count || 0 }}
          </strong>
        </div>
      </v-list-item-subtitle>
    </div>
  </v-list-item>
</template>

<script>
import { mdiCheckAll, mdiHeart, mdiComment, mdiPlayBox, mdiSync } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { MyAscentStatusMixin } from '~/mixins/MyAscentStatusMixin'
import GymRouteGradeAndPoint from '~/components/gymRoutes/partial/GymRouteGradeAndPoint'
import GymRouteAvatar from '~/components/gymRoutes/GymRouteAvatar'
import GymRouteClimbingSimpleStyleIcons from '~/components/gymRoutes/partial/GymRouteClimbingSimpleStyleIcons'
import GymRouteSubLevel from '~/components/gymRoutes/GymRouteSubLevel.vue'

export default {
  name: 'GymRouteListItem',
  components: {
    GymRouteSubLevel,
    GymRouteClimbingSimpleStyleIcons,
    GymRouteAvatar,
    GymRouteGradeAndPoint
  },
  mixins: [ImageVariantHelpers, MyAscentStatusMixin],

  props: {
    modelValue: {
      type: Array,
      default: null
    },
    gymRoute: {
      type: Object,
      required: true
    },
    relativePath: {
      type: Boolean,
      default: true
    },
    clickCallback: {
      type: Function,
      default: null
    },
    highlightSectors: {
      type: Boolean,
      default: false
    },
    multipleSelection: {
      type: Boolean,
      default: false
    },
    switchMultiSelection: {
      type: Function,
      default: null
    },
    bordered: {
      type: Boolean,
      default: false
    }
  },

  emits: ['update:modelValue'],

  setup () {
    return {
      mdiCheckAll,
      mdiHeart,
      mdiComment,
      mdiPlayBox,
      mdiSync
    }
  },

  data () {
    return {
      selected: this.modelValue?.includes(this.gymRoute.id),
      selectedRoutes: this.modelValue,
      longPressTimeOut: null,
      activeMultiSelectedOnMouseUp: false
    }
  },

  computed: {
    activeGymRouteId () {
      return this.$route.query.route
    },

    activeRoute () {
      return parseInt(this.activeGymRouteId) === this.gymRoute.id
    },

    itemListClass () {
      const klass = []
      if (this.bordered) {
        klass.push('border')
      }
      if (this.gymRoute.thumbnail) {
        klass.push('pl-0')
      }
      return klass.join(' ')
    },

    backgroundColor () {
      if (this.selected) {
        return 'background-color: rgba(116, 58, 213, 0.1)'
      } else if (this.MD_myAscentStatus) {
        const alpha = this.MD_myAscentStatus.value === 'project' ? 0.2 : 0.5
        return `background: linear-gradient(90deg, rgba(255, 255, 255, 0) 15%, ${this.MM_myAscentColorBuilder(alpha)} 100%);`
      } else {
        return null
      }
    }
  },

  watch: {
    selected () {
      if (this.selected) {
        if (!this.modelValue.includes(this.gymRoute.id)) {
          this.selectedRoutes.push(this.gymRoute.id)
        }
      } else {
        this.selectedRoutes = this.selectedRoutes.filter(id => id !== this.gymRoute.id)
      }
      this.$emit('update:modelValue', this.selectedRoutes)
    },

    modelValue () {
      this.selectedRoutes = this.modelValue
      this.selected = this.modelValue.includes(this.gymRoute.id)
    }
  },

  methods: {
    openGymRoute () {
      if (this.multipleSelection) {
        this.selected = this.gymRoute.sections.length > 1 ? false : !this.selected
      } else if (this.clickCallback) {
        this.clickCallback(this.gymRoute)
      } else {
        const query = { ...this.$route.query }
        if (!this.activeRoute) { query.route = this.gymRoute.id }
        const path = this.relativePath ? this.$route.path : this.gymRoute.gym_space_app_path
        // From one route to another: the first one is not a step to go back through
        const replace = !!this.$route.query.route && path === this.$route.path
        this.$router.push({ path, query, replace })
      }
    },

    onMouseEnter () {
      if (this.highlightSectors) {
        this.$bus.emit('activeSector', this.gymRoute.gym_sector.id)
      }
    },

    startLongPress () {
      if (typeof this.switchMultiSelection === 'function' && this.$auth.loggedIn) {
        clearTimeout(this.longPressTimeOut)
        this.longPressTimeOut = setTimeout(() => {
          clearTimeout(this.longPressTimeOut)
          if (this.multipleSelection === false) {
            this.switchMultiSelection()
            this.selected = true
          }
        }, 800)
      }
    },

    endLongPress () {
      if (typeof this.switchMultiSelection === 'function' && this.$auth.loggedIn) {
        clearTimeout(this.longPressTimeOut)
      }
    }
  }
}
</script>
