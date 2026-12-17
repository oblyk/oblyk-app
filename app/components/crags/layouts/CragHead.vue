<template>
  <div class="crag-header">
    <v-img
      height="400px"
      :lazy-src="imageVariant(picture, { fit: 'scale-down', width: 720, height: 720 })"
      :src="imageVariant(picture, { fit: 'scale-down', width: 720, height: 720 })"
      :srcset="`
        ${imageVariant(picture, { fit: 'scale-down', width: 720, height: 720 })} 640w,
        ${imageVariant(picture, { fit: 'scale-down', width: 1080, height: 1080 })} 960w,
        ${imageVariant(picture, { fit: 'scale-down', width: 1920, height: 1920 })} 1200w`
      "
      class="crag-header-banner text-white"
      cover
    >
      <template #placeholder>
        <div class="crag-header-banner-spinner">
          <v-progress-circular
            indeterminate
            :color="$vuetify.theme.current.dark ? 'white' : 'blue-grey'"
          />
        </div>
      </template>
      <v-theme-provider theme="dark">
        <v-btn
          class="see-on-map-btn"
          elevation="0"
          color="primary"
          size="small"
          :to="`/maps/crags?lat=${crag.latitude}&lng=${crag.longitude}&zoom=16&crag_id=${crag.id}`"
        >
          <v-icon start>
            {{ mdiArrowLeft }}
          </v-icon>
          {{ $t('actions.seeOnTheMap') }}
        </v-btn>
        <div class="crag-header-title">
          <h1 class="font-weight-medium mb-n1">
            {{ crag.name }}
          </h1>

          <!-- Localisation part -->
          <div class="mb-1">
            <v-icon
              size="small"
              class="mr-1 mb-1"
            >
              {{ mdiMapMarkerRadiusOutline }}
            </v-icon>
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
              variant="tonal"
            >
              <v-icon size="small" start>
                {{ oblykPartner }}
              </v-icon>
              {{ crag.ascent_users_count }}
            </v-chip>
            <v-chip
              v-if="crag.ascents_count > 0"
              size="small"
              variant="tonal"
            >
              <v-icon size="small" start>
                {{ mdiCheckAll }}
              </v-icon>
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
              <v-menu
                v-if="$auth.loggedIn"
              >
                <template #activator="{ props }">
                  <v-btn
                    variant="outlined"
                    min-width="30"
                    v-bind="props"
                  >
                    <v-icon>
                      {{ mdiDotsVertical }}
                    </v-icon>
                  </v-btn>
                </template>
                <v-list>
                  <v-list-item
                    :to="`${crag.app_path}/edit`"
                  >
                    <template #prepend>
                      <v-icon>{{ mdiPencil }}</v-icon>
                    </template>
                    <v-list-item-title>
                      {{ $t('actions.edit') }}
                    </v-list-item-title>
                  </v-list-item>
                  <v-list-item
                    v-if="$auth.loggedIn && $auth.user.super_admin"
                    :to="`/alerts/Crag/${crag.id}/new?redirect_to=${$route.fullPath}`"
                  >
                    <template #prepend>
                      <v-icon>{{ mdiBellPlus }}</v-icon>
                    </template>
                    <v-list-item-title>
                      {{ $t('actions.addAlert') }}
                    </v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-menu>
            </client-only>
          </div>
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

  setup () {
    return {
      mdiDotsVertical,
      mdiMapMarkerRadiusOutline,
      mdiBellPlus,
      mdiPencil,
      mdiArrowLeft,
      oblykPartner,
      mdiCheckAll
    }
  },

  data () {
    return {
      picture: this.crag.attachments.cover
    }
  },

  mounted () {
    this.$bus.on('updateCragBannerSrc', this.setPicture)
  },

  beforeUnmount () {
    this.$bus.off('updateCragBannerSrc', this.setPicture)
  },

  methods: {
    setPicture (picture) {
      this.picture = picture
    }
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
    background-color: rgba(0, 0, 0, 0.6);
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
