<template>
  <v-list-item
    link
    :to="callback ? undefined : route.app_path"
    :aria-haspopup="callback ? undefined : 'dialog'"
    @click="cragRouteClick"
  >
    <template #prepend>
      <crag-route-avatar
        :crag-route="route"
        base-font-size="1rem"
        class="mr-2"
      />
    </template>
      <v-list-item-title>
        <climbing-style-icon
          :climbing-style="route.climbing_type"
          small
          class="vertical-align-text-top"
          style="padding-top: 3px"
        />
        <client-only>
          <ascent-crag-route-status-icon
            v-if="$auth.loggedIn"
            :crag-route="route"
            class="mb-1"
          />
        </client-only>
        {{ route.name }}
        <crag-route-note
          :route="route"
          class="mb-1"
        />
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
        <small
          v-if="route.ascents_count > 0"
          class="ml-2 d-inline-block rounded border py-1 px-2"
          :title="$t('components.ascent.countInfos', { count: route.ascents_count }, route.ascents_count)"
        >
          {{ route.ascents_count }}
          <v-icon
            class="vertical-align-sub"
            size="small"
          >
            {{ mdiCheckAll }}
          </v-icon>
        </small>
      </v-list-item-title>
      <v-list-item-subtitle class="span-comma">
        <span v-if="route.crag_sector">
          <v-icon size="x-small">
            {{ mdiTextureBox }}
          </v-icon>
          {{ route.crag_sector.name }}
        </span>
        <span v-if="route.height">
          {{ route.height }} {{ $t('common.meters') }}
        </span>
        <span v-if="route.opener || route.open_year">
          {{ $t('common.open') }}
          <span v-if="route.opener">
            {{ $t('common.by') }} {{ route.opener }}
          </span>
          <span v-if="route.open_year">
            {{ $t('common.in') }} {{ route.open_year }}
          </span>
        </span>
      </v-list-item-subtitle>
  </v-list-item>
</template>

<script>
import { mdiCamera, mdiFilmstrip, mdiComment, mdiTextureBox, mdiCheckAll } from '@mdi/js'
import AscentCragRouteStatusIcon from '@/components/ascentCragRoutes/AscentCragRouteStatusIcon'
import ClimbingStyleIcon from '~/components/crags/ClimbingStyleIcon'
import CragRouteAvatar from '@/components/cragRoutes/partial/CragRouteAvatar'
import CragRouteNote from '~/components/cragRoutes/partial/CragRouteNote'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

export default {
  name: 'CragRouteListItem',
  components: { CragRouteNote, ClimbingStyleIcon, AscentCragRouteStatusIcon, CragRouteAvatar },
  mixins: [PreviewDialogHelpers],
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
      mdiTextureBox,
      mdiCheckAll
    }
  },

  methods: {
    cragRouteClick (event) {
      if (this.callback) {
        this.callback(this.route)
      } else {
        this.previewLinkClick(event, 'crag_route', this.route.id)
      }
    }
  }
}
</script>
