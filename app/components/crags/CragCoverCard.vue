<template>
  <nuxt-link
    :to="crag.app_path"
    class="discrete-link"
  >
    <v-img
      :src="imageVariant(crag.attachments.cover, { fit: 'scale-down', width: 720, height: 720 })"
      height="170"
      class="rounded-sm mb-2 d-flex align-end text-white"
      :alt="crag.name"
      gradient="to bottom, rgba(0, 0, 0, 0) 20%, rgba(0, 0, 0, 0.6) 100%"
      cover
    >
      <v-theme-provider theme="dark">
        <div class="flex-grow-1 pl-2">
          <div class="d-flex align-center">
            <div class="flex-grow-1">
              <p class="mb-n1 text-truncate font-weight-bold">
                {{ crag.name }}
              </p>
              <p class="text-truncate text-label-large">
                <crag-climb-icons
                  :crag="crag"
                  class="vertical-align-text-bottom"
                />
                | {{ crag.city }} - <cite>{{ crag.country }}</cite>
              </p>
            </div>
            <subscribe-btn
              :subscribe-id="crag.id"
              subscribe-type="Crag"
              class="flex-shrink-0"
              :large="false"
            />
          </div>
          <div class="mb-0 pb-1 text-truncate">
            <v-chip
              v-if="crag.ascent_users_count"
              size="small"
              variant="outlined"
            >
              <v-icon size="small" start>
                {{ oblykPartner }}
              </v-icon>
              {{ $t('components.search.count.user', { count: crag.ascent_users_count }, crag.ascent_users_count) }}
            </v-chip>
            <v-chip
              v-if="crag.ascents_count"
              size="small"
              variant="outlined"
            >
              <v-icon size="small" start>
                {{ mdiCheckAll }}
              </v-icon>
              {{ $t('common.figures.ascents', { count: crag.ascents_count }, crag.ascents_count) }}
            </v-chip>
          </div>
        </div>
      </v-theme-provider>
    </v-img>
  </nuxt-link>
</template>
<script>
import { mdiCheckAll } from '@mdi/js'
import { oblykPartner } from '~/assets/oblyk-icons'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import SubscribeBtn from '~/components/forms/SubscribeBtn.vue'
import CragClimbIcons from '~/components/crags/CragClimbIcons.vue'

export default {
  name: 'CragCoverCard',
  components: { CragClimbIcons, SubscribeBtn },
  mixins: [ImageVariantHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiCheckAll,
      oblykPartner
    }
  }
}
</script>
