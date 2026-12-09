<template>
  <v-list-item
    link
    class="pl-1"
    @click="click"
  >
    <template #prepend>
      <crag-route-avatar
        :crag-route="route"
        base-font-size="1rem"
        class="mr-2"
      />
    </template>
    <div class="pt-2 pb-2">
      <v-list-item-title>
        <climbing-style-icon
          :climbing-style="route.climbing_type"
          small
        />
        <ascent-crag-route-status-icon
          v-if="$auth.loggedIn"
          :crag-route="route"
        />
        {{ route.name }}
        <grade-route-note :route="route" />
        <v-icon
          v-if="route.photos_count > 0"
          :title="$t('components.photo.countInfos', { count: route.photos_count }, route.photos_count)"
          size="small"
          class="ml-3"
        >
          {{ mdiCamera }}
        </v-icon>
        <v-icon
          v-if="route.videos_count > 0"
          :title="$t('components.video.countInfos', { count: route.videos_count }, route.videos_count)"
          size="small"
          class="ml-3"
        >
          {{ mdiFilmstrip }}
        </v-icon>
        <v-icon
          v-if="route.comments_count > 0"
          :title="$t('components.comment.countInfos', { count: route.comments_count }, route.comments_count)"
          size="small"
          class="ml-3"
        >
          {{ mdiComment }}
        </v-icon>
      </v-list-item-title>
      <v-list-item-subtitle class="span-comma">
        <span>
          <v-icon size="x-small">
            {{ mdiTerrain }}
          </v-icon>
          {{ route.crag.name }}
        </span>
        <span v-if="route.height">
          {{ route.height }} {{ $t('common.meters') }}
        </span>
        <span v-if="route.opener || route.open_year">
          {{ $t('common.open') }}
        </span>
        <span v-if="route.opener">
          {{ $t('common.by') }} {{ route.opener }}
        </span>
        <span v-if="route.open_year">
          {{ $t('common.in') }} {{ route.open_year }}
        </span>
      </v-list-item-subtitle>
    </div>
  </v-list-item>
</template>

<script>
import { mdiCamera, mdiFilmstrip, mdiComment, mdiTerrain } from '@mdi/js'
import GradeRouteNote from '@/components/cragRoutes/partial/CragRouteNote'
import CragRouteAvatar from '@/components/cragRoutes/partial/CragRouteAvatar'
import AscentCragRouteStatusIcon from '@/components/ascentCragRoutes/AscentCragRouteStatusIcon'
import ClimbingStyleIcon from '~/components/crags/ClimbingStyleIcon.vue'

export default {
  name: 'CragRouteSmallLine',
  components: {
    ClimbingStyleIcon,
    AscentCragRouteStatusIcon,
    CragRouteAvatar,
    GradeRouteNote
  },

  props: {
    route: {
      type: Object,
      required: true
    },

    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      mdiCamera,
      mdiFilmstrip,
      mdiComment,
      mdiTerrain
    }
  },

  methods: {
    click () {
      if (this.callback) {
        this.callback(this.route)
      } else {
        this.$bus.emit('getCragRouteInDrawer', this.route.crag.id, this.route.id)
      }
    }
  }
}
</script>
