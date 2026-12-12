<template>
  <v-list-item
    class="rounded-list-item pl-2 py-0"
    :class="bordered ? 'border' : null"
    :style="backgroundColor"
    style="position: relative"
    prepend-gap="3"
    @click="openSprayWallRoute"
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
          size="80"
          :color="MM_myAscentColorBuilder(0.4)"
        >
          {{ mdiSync }}
        </v-icon>
        <strong
          style="position: absolute; top: 45px; left: 54px; font-size: 1.4em"
        >
          x{{ MD_myAscentRepetitionCount }}
        </strong>
      </span>
      <v-icon
        v-if="MD_myAscentRopingStatus"
        size="62"
        :color="MM_myAscentColorBuilder(0.4)"
      >
        {{ MD_myAscentRopingStatus.icon }}
      </v-icon>
      <v-icon
        size="62"
        :color="MM_myAscentColorBuilder(0.4)"
      >
        {{ MD_myAscentStatus.icon }}
      </v-icon>
    </div>

    <template #prepend>
      <v-avatar size="65" class="my-1 mr-2">
        <v-avatar
          rounded="pill"
          size="65"
          class="mt-0 mb-0"
          :style="itemStyle"
        >
          <spray-wall-route-avatar
            v-if="(sprayWallRoute.spray_wall_route_holds || []).length > 0"
            :spray-wall-route="sprayWallRoute"
            :spray-wall="sprayWall"
          />
          <v-icon v-else style="opacity: 0.3" size="40">
            {{ oblykSprayWall }}
          </v-icon>
        </v-avatar>
      </v-avatar>
    </template>
    <div style="position: relative">
      <v-list-item-title class="d-flex">
        <div class="mr-auto text-truncate">
          <v-icon
            v-if="sprayWallRoute.inactive_holds_count > 0"
            color="red"
            size="small"
          >
            {{ mdiCancel }}
          </v-icon>
          {{ sprayWallRoute.name }}
        </div>
        <div class="pt-1 text-no-wrap">
          <gym-route-grade-and-point
            :gym-route="sprayWallRoute"
            inline
          />
          <gym-route-sub-level
            v-if="sprayWallRoute.sub_level"
            class="ml-1"
            :gym-route="sprayWallRoute"
          />
        </div>
      </v-list-item-title>
      <v-list-item-subtitle class="d-flex">
        <div class="mr-auto">
          <v-chip
            v-if="sprayWallRoute.spray_wall_route_variants_count > 0"
            class="px-1 mr-1"
            size="x-small"
          >
            <v-avatar class="back-app-color" start>
              {{ sprayWallRoute.spray_wall_route_variants_count }}
            </v-avatar>
            <v-icon size="x-small">
              {{ mdiArrowRightTopBold }}
            </v-icon>
          </v-chip>
          <v-chip
            v-if="sprayWallRoute.spray_wall_route_parent_id != null"
            class="px-0 mr-1"
            size="x-small"
          >
            <v-icon size="17" style="margin-top: 2px">
              {{ mdiSourceCommitEnd }}
            </v-icon>
          </v-chip>
          <spray-wall-route-climbing-simple-style-icons :spray-wall-route="sprayWallRoute" />
        </div>
        <div>
          <!-- Likes -->
          <strong v-if="sprayWallRoute.likes_count && sprayWallRoute.likes_count > 0">
            <v-icon
              class="vertical-align-text-bottom"
              color="red"
              size="small"
            >
              {{ mdiHeart }}
            </v-icon>
            {{ sprayWallRoute.likes_count }}
          </strong>

          <!-- videos -->
          <strong
            v-if="sprayWallRoute.videos_count || 0 !== 0"
            class="text-disabled"
          >
            <v-icon
              size="small"
              class="ml-2 text-disabled vertical-align-top"
            >
              {{ mdiPlayBox }}
            </v-icon>
            {{ sprayWallRoute.videos_count || 0 }}
          </strong>

          <!-- comments -->
          <strong
            v-if="sprayWallRoute.all_comments_count || 0 !== 0"
            class="text-disabled"
          >
            <v-icon
              size="small"
              class="ml-2 text-disabled"
            >
              {{ mdiComment }}
            </v-icon>
            {{ sprayWallRoute.all_comments_count || 0 }}
          </strong>

          <!-- Ascents -->
          <strong
            v-if="sprayWallRoute.ascents_count || 0 !== 0"
            class="text-disabled"
          >
            <v-icon
              size="small"
              class="ml-2 text-disabled"
            >
              {{ mdiCheckAll }}
            </v-icon>
            {{ sprayWallRoute.ascents_count || 0 }}
          </strong>
        </div>
      </v-list-item-subtitle>
    </div>
  </v-list-item>
</template>

<script>
import { mdiHeart, mdiPlayBox, mdiComment, mdiCheckAll, mdiSync, mdiCancel, mdiArrowRightTopBold, mdiSourceCommitEnd } from '@mdi/js'
import { oblykSprayWall } from '~/assets/oblyk-icons'
import { MyAscentStatusMixin } from '~/mixins/MyAscentStatusMixin'
import SprayWallRouteAvatar from '~/components/sprayWallRoutes/SprayWallRouteAvatar'
import GymRouteGradeAndPoint from '~/components/gymRoutes/partial/GymRouteGradeAndPoint'
import GymRouteSubLevel from '~/components/gymRoutes/GymRouteSubLevel'
import SprayWallRouteClimbingSimpleStyleIcons from '~/components/sprayWallRoutes/SprayWallRouteClimbingSimpleStyleIcons'

export default {
  name: 'SprayWallRouteItem',
  components: {
    SprayWallRouteClimbingSimpleStyleIcons,
    GymRouteSubLevel,
    GymRouteGradeAndPoint,
    SprayWallRouteAvatar
  },
  mixins: [MyAscentStatusMixin],
  props: {
    sprayWall: {
      type: Object,
      required: true
    },
    sprayWallRoute: {
      type: Object,
      required: true
    },
    absolutePath: {
      type: Boolean,
      default: false
    },
    clickCallback: {
      type: Function,
      default: null
    },
    bordered: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiHeart,
      mdiPlayBox,
      mdiComment,
      mdiCheckAll,
      mdiSync,
      mdiCancel,
      oblykSprayWall,
      mdiArrowRightTopBold,
      mdiSourceCommitEnd
    }
  },

  computed: {
    itemStyle () {
      const color = this.sprayWallRoute.level_index ? this.sprayWallRoute.level_color : this.sprayWallRoute.grade_color
      return `border-style: solid; border-width: 5px; border-color: ${color}`
    },

    backgroundColor () {
      if (this.MD_myAscentStatus) {
        const alpha = this.MD_myAscentStatus.value === 'project' ? 0.2 : 0.5
        return `background: linear-gradient(90deg, rgba(255, 255, 255, 0) 15%, ${this.MM_myAscentColorBuilder(alpha)} 100%);`
      } else {
        return null
      }
    }
  },

  methods: {
    openSprayWallRoute () {
      const query = { ...this.$route.query }
      query.spray_wall_route = this.sprayWallRoute.id

      if (this.clickCallback) {
        this.clickCallback(this.sprayWallRoute)
      } else if (this.absolutePath) {
        this.$router.push({ path: this.sprayWallRoute.spray_wall.app_path, query: { spray_wall_route: this.sprayWallRoute.id } })
      } else {
        this.$router.replace({ path: this.$route.path, query })
      }
    }
  }
}
</script>
