<template>
  <v-list-item
    lines="three"
    :to="callback ? null : sprayWallPath()"
    class="rounded pl-0"
    :class="bordered ? 'border' : null"
    @click="callback ? callback(sprayWall) : null"
  >
    <template #prepend>
      <v-avatar rounded="0" size="88" class="my-0 mr-4 pl-0">
        <v-img
          :src="imageVariant(sprayWall.attachments.picture, { fit: 'scale-down', width: 720, height: 720 })"
          max-height="88"
          max-width="88"
          style="border-radius: 10px 0 0 10px;"
          cover
        />
      </v-avatar>
    </template>
    <div class="py-0 align-self-center">
      <v-list-item-title :class="archived ? 'text-disabled' : ''">
        <v-icon
          :color="archived ? null : 'primary'"
          class="mr-1 mb-1"
        >
          {{ oblykSprayWall }}
        </v-icon>
        {{ sprayWall.name || 'Spray Wall' }}
      </v-list-item-title>
      <v-list-item-subtitle>
        <v-chip
          v-if="archived"
          size="x-small"
          class="font-weight-medium px-2"
        >
          Archivé
        </v-chip>
        <v-chip
          v-if="sprayWall.draft"
          size="x-small"
          class="font-weight-medium px-2"
          color="warning"
          variant="flat"
        >
          Brouillon
        </v-chip>
        <span v-if="admin">
          {{ sprayWall.spray_wall_holds_count }} prises,
        </span>
        <span>
          {{ sprayWall.spray_wall_routes_count }} blocs
        </span>
      </v-list-item-subtitle>
      <v-list-item-subtitle>
        {{ sprayWall.spray_wall_users_count }} ouvreurs
      </v-list-item-subtitle>
    </div>
  </v-list-item>
</template>

<script>
import { oblykSprayWall } from '~/assets/oblyk-icons'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'SprayWallListItem',
  mixins: [ImageVariantHelpers],
  props: {
    sprayWall: {
      type: Object,
      required: true
    },
    admin: {
      type: Boolean,
      default: false
    },
    bordered: {
      type: Boolean,
      default: false
    },
    callback: {
      type: Function,
      default: null
    }
  },

  setup () {
    return {
      oblykSprayWall
    }
  },

  computed: {
    archived () {
      return this.sprayWall.archived_at !== null
    }
  },

  methods: {
    sprayWallPath () {
      return this.admin ? this.sprayWall.admin_app_path : this.sprayWall.app_path
    }
  }
}
</script>
