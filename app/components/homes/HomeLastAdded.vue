<template>
  <div class="mb-15">
    <!-- Last crags -->
    <h2 class="mb-2 text-headline-medium font-weight-bold">
      <v-icon start>
        {{ mdiTerrain }}
      </v-icon>
      {{ $t('home.lastObjects.crags') }}
    </h2>

    <div
      v-if="loadingLastAdded"
      class="last-objects"
    >
      <div class="last-objects-list">
        <div
          v-for="n in 10"
          :key="`crag-skeleton-${n}`"
          class="last-objects-item"
        >
          <v-skeleton-loader
            type="image"
            class="last-objects-skeleton rounded overflow-hidden"
            height="170"
          />
        </div>
      </div>
    </div>
    <div
      v-else
      class="last-objects"
    >
      <div
        ref="cragsList"
        class="last-objects-list"
      >
        <div
          v-for="(crag, cragIndex) in lastObjects.crags"
          :key="`crag-index-${cragIndex}`"
          class="last-objects-item"
          @click.capture="previewLinkClick($event, 'crag', crag.id)"
        >
          <!-- Real link for indexing; the click (caught in the capture phase, before the link navigates) opens the preview -->
          <nuxt-link
            :to="crag.app_path"
            aria-haspopup="dialog"
          >
            <v-img
              class="rounded"
              :src="imageVariant(crag.attachments.cover, { fit: 'scale-down', width: 720, height: 720 })"
              height="170"
              :alt="crag.name"
              cover
            >
              <div class="last-objects-item-description">
                <p class="mb-n1 text-truncate font-weight-bold">
                  {{ crag.name }}
                </p>
                <p class="text-truncate">
                  <small>
                    {{ crag.city }}, {{ crag.region }}
                  </small>
                </p>
              </div>
            </v-img>
          </nuxt-link>
        </div>
      </div>
      <v-btn
        class="last-objects-scroll-to-right"
        icon
        size="small"
        color="primary"
        elevation="0"
        @click="scrollLastObjectsList('cragsList')"
      >
        <v-icon>
          {{ mdiArrowRight }}
        </v-icon>
      </v-btn>
    </div>

    <!-- Last gyms -->
    <h3 class="mb-2 mt-10 text-headline-medium font-weight-bold">
      <v-icon start>
        {{ mdiOfficeBuildingMarker }}
      </v-icon>
      {{ $t('home.lastObjects.gyms') }}
    </h3>

    <div
      v-if="loadingLastAdded"
      class="last-objects"
    >
      <div class="last-objects-list">
        <div
          v-for="n in 10"
          :key="`gym-skeleton-${n}`"
          class="last-objects-item"
        >
          <v-skeleton-loader
            type="image"
            class="last-objects-skeleton rounded overflow-hidden"
            height="170"
          />
        </div>
      </div>
    </div>
    <div
      v-else
      class="last-objects"
    >
      <div
        ref="gymsList"
        class="last-objects-list"
      >
        <div
          v-for="(gym, gymIndex) in lastObjects.gyms"
          :key="`gym-index-${gymIndex}`"
          class="last-objects-item"
          @click.capture="previewLinkClick($event, 'gym', gym.id)"
        >
          <!-- Real link for indexing; the click (caught in the capture phase, before the link navigates) opens the preview -->
          <nuxt-link
            :to="gym.app_path"
            aria-haspopup="dialog"
          >
            <v-img
              class="rounded"
              :src="imageVariant(gym.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
              height="170"
              :alt="gym.name"
              cover
            >
              <div class="last-objects-item-description">
                <p class="mb-n1 text-truncate font-weight-bold">
                  {{ gym.name }}
                </p>
                <p class="text-truncate">
                  <small>
                    {{ gym.city }}, {{ gym.country }}
                  </small>
                </p>
              </div>
            </v-img>
          </nuxt-link>
        </div>
      </div>
      <v-btn
        class="last-objects-scroll-to-right"
        icon
        size="small"
        color="primary"
        elevation="0"
        @click="scrollLastObjectsList('gymsList')"
      >
        <v-icon>
          {{ mdiArrowRight }}
        </v-icon>
      </v-btn>
    </div>

    <!-- Last crag routes -->
    <h3 class="mb-5 mt-10 text-headline-medium font-weight-bold">
      <v-icon start>
        {{ mdiSourceBranch }}
      </v-icon>
      {{ $t('home.lastObjects.cragRoutes') }}
    </h3>

    <v-row
      v-if="loadingLastAdded"
      :gap="[16, 5]"
    >
      <v-col
        v-for="n in 10"
        :key="`crag-route-skeleton-${n}`"
        cols="12"
        md="6"
        lg="4"
      >
        <v-skeleton-loader type="list-item-avatar-two-line" />
      </v-col>
    </v-row>
    <v-row
      v-else
      :gap="[16, 5]"
    >
      <v-col
        v-for="(cragRoute, index) in lastObjects.cragRoutes"
        :key="`crag-route-ascent-${index}`"
        cols="12"
        md="6"
        lg="4"
      >
        <crag-route-small-line :route="cragRoute" />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mdiArrowRight, mdiTerrain, mdiOfficeBuildingMarker, mdiSourceBranch } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'
import CragRouteSmallLine from '~/components/cragRoutes/CragRouteSmallLine'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'HomeLastAdded',
  components: { CragRouteSmallLine },
  mixins: [ImageVariantHelpers, PreviewDialogHelpers],
  setup () {
    return {
      mdiArrowRight,
      mdiTerrain,
      mdiOfficeBuildingMarker,
      mdiSourceBranch
    }
  },

  data () {
    return {
      loadingLastAdded: true,
      lastObjects: {
        crags: [],
        cragRoutes: [],
        gyms: []
      }
    }
  },

  mounted () {
    this.getLastAdded()
  },

  methods: {
    getLastAdded () {
      new OblykApi(this.$axios, this.$auth)
        .get('/last_added')
        .then((resp) => {
          this.lastObjects.crags = resp.data.crags
          this.lastObjects.cragRoutes = resp.data.crag_routes
          this.lastObjects.gyms = resp.data.gyms
        })
        .finally(() => {
          this.loadingLastAdded = false
        })
    },

    scrollLastObjectsList (listRef) {
      const scrollOffset = this.$refs[listRef].offsetWidth > 520 ? 520 : 260
      this.$refs[listRef].scrollTo({
        left: this.$refs[listRef].scrollLeft + scrollOffset,
        behavior: 'smooth'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.last-objects {
  position: relative;
  .last-objects-list {
    position: relative;
    white-space: nowrap;
    overflow-x: auto;
  }
  .last-objects-item {
    position: relative;
    vertical-align: top;
    display: inline-block;
    width: 250px;
    margin-right: 10px;
    .last-objects-item-description {
      padding: 5px 10px;
      position: absolute;
      background-color: rgba(0, 0, 0, 0.5);
      bottom: 0;
      width: 100%;
      color: white;
      text-decoration: none;
    }
  }
  .last-objects-skeleton :deep(.v-skeleton-loader__image) {
    /* the image bone has a fixed height by default, which leaves bands of the loader background */
    height: 100%;
  }
  .last-objects-scroll-to-right {
    position: absolute;
    right: -20px;
    top: 64px
  }
}

@media screen and (max-width: 839px) {
  .last-objects .last-objects-scroll-to-right {
    right: -8px;
  }
}
</style>
