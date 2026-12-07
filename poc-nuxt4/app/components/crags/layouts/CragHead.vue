<!-- Port Vuetify 4 de components/crags/layouts/CragHead.vue -->
<template>
  <div class="crag-header">
    <v-img
      height="400px"
      cover
      :lazy-src="imageVariant(picture, { fit: 'scale-down', width: 720, height: 720 })"
      :src="imageVariant(picture, { fit: 'scale-down', width: 720, height: 720 })"
      :srcset="`
        ${imageVariant(picture, { fit: 'scale-down', width: 720, height: 720 })} 640w,
        ${imageVariant(picture, { fit: 'scale-down', width: 1080, height: 1080 })} 960w,
        ${imageVariant(picture, { fit: 'scale-down', width: 1920, height: 1920 })} 1200w`
      "
      class="crag-header-banner"
    >
      <template #placeholder>
        <div class="crag-header-banner-spinner">
          <v-progress-circular
            indeterminate
            :color="$vuetify.theme.current.dark ? 'white' : 'blue-grey'"
          />
        </div>
      </template>
      <v-btn
        class="see-on-map-btn"
        variant="flat"
        color="primary"
        size="small"
        :prepend-icon="mdiArrowLeft"
        :to="`/maps/crags?lat=${crag.latitude}&lng=${crag.longitude}&zoom=16&crag_id=${crag.id}`"
      >
        {{ $t('actions.seeOnTheMap') }}
      </v-btn>
      <!-- `dark` (texte clair sur l'image) n'existe plus sur v-img : thème sombre local -->
      <v-theme-provider theme="dark" with-background class="crag-header-title">
        <h1 class="font-weight-medium mb-n1">
          {{ crag.name }}
        </h1>

        <!-- Localisation part -->
        <div class="mb-1">
          <v-icon
            :icon="mdiMapMarkerRadiusOutline"
            size="small"
            class="mr-1 mb-1"
          />
          <span>
            {{ crag.city }}, {{ crag.region }} ({{ crag.country }})
          </span>
        </div>

        <!-- Ascents count -->
        <div
          v-if="crag.ascent_users_count > 0 || crag.ascents_count > 0"
          class="mb-1"
        >
          <v-chip
            v-if="crag.ascent_users_count > 0"
            size="small"
            variant="outlined"
            :prepend-icon="oblykPartner"
            class="mr-1"
          >
            {{ crag.ascent_users_count }}
          </v-chip>
          <v-chip
            v-if="crag.ascents_count > 0"
            size="small"
            variant="outlined"
            :prepend-icon="mdiCheckAll"
          >
            {{ crag.ascents_count }}
          </v-chip>
        </div>

        <!-- Share and edit buttons -->
        <div>
          <client-only>
            <share-btn
              :title="crag.name"
              :url="crag.app_path"
              :icon="false"
            />
            <v-menu v-if="$auth.loggedIn">
              <template #activator="{ props }">
                <v-btn
                  :icon="mdiDotsVertical"
                  variant="outlined"
                  size="small"
                  class="ml-1"
                  v-bind="props"
                />
              </template>
              <v-list>
                <v-list-item
                  :to="`${crag.app_path}/edit`"
                  :prepend-icon="mdiPencil"
                  :title="$t('actions.edit')"
                />
                <v-list-item
                  v-if="$auth.loggedIn && $auth.user.super_admin"
                  :to="`/alerts/Crag/${crag.id}/new?redirect_to=${$route.fullPath}`"
                  :prepend-icon="mdiBellPlus"
                  :title="$t('actions.addAlert')"
                />
              </v-list>
            </v-menu>
          </client-only>
        </div>
      </v-theme-provider>
    </v-img>
  </div>
</template>

<script>
import {
  mdiDotsVertical,
  mdiMapMarkerRadiusOutline,
  mdiBellPlus,
  mdiPencil,
  mdiArrowLeft,
  mdiCheckAll
} from '@mdi/js'
import { oblykPartner } from '~/assets/oblyk-icons'
import ShareBtn from '~/components/ui/ShareBtn.vue'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'CragHead',
  components: { ShareBtn },
  mixins: [ImageVariantHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      picture: this.crag.attachments.cover,

      mdiDotsVertical,
      mdiMapMarkerRadiusOutline,
      mdiBellPlus,
      mdiPencil,
      mdiArrowLeft,
      oblykPartner,
      mdiCheckAll
    }
  },

  mounted () {
    this.$bus.on('updateCragBannerSrc', (picture) => {
      this.picture = picture
    })
  },

  beforeUnmount () {
    this.$bus.off('updateCragBannerSrc')
  }
}
</script>
<style lang="scss" scoped>
.crag-header {
  border-radius: 15px;
  .see-on-map-btn {
    border: 2px solid white;
    position: absolute;
    left: 5px;
    top: 5px;
  }
  .crag-header-banner {
    border-radius: 15px;
    .crag-header-banner-spinner {
      position: absolute;
      top: 10px;
      right: 10px;
    }
  }
  .crag-header-title {
    position: absolute;
    padding: 1em;
    background-color: rgba(0, 0, 0, 0.6) !important;
    border-radius: 15px;
    bottom: 20px;
    left: 20px;
    h1 {
      font-size: 1.7em;
      margin: 0;
    }
  }
}
@media screen and (max-width: 767px) {
  .crag-header {
    .crag-header-title {
      width: 100%;
      border-radius: 0;
      bottom: 0;
      left: 0;
    }
  }
}
</style>
