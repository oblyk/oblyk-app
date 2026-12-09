<template>
  <div class="daily-ascent-crag">
    <v-img
      :src="imageVariant(part.crag.attachments.cover, { fit: 'scale-down', width: 720, height: 720 })"
      class="hoverable text-white"
      width="250"
      height="160"
      gradient="to bottom, rgba(0, 0, 0, 0) 60%, rgba(0, 0, 0, 0.8) 100%"
      cover
      @click="openDialogue()"
    >
      <v-theme-provider theme="dark">
        <div class="daily-ascent-crag-description">
          <p class="mb-n2">
            {{ part.crag.name }}
          </p>
          <p>
            <small class="font-italic">
              {{ part.ascents.length }} {{ $t('common.crosses') }} {{ dateFromNow(part.date) }}
            </small>
          </p>
        </div>
      </v-theme-provider>
    </v-img>

    <v-dialog
      v-model="dialog"
      :fullscreen="isMobile"
      width="500"
    >
      <v-card
        class="d-flex flex-column justify-space-between"
        :class="isMobile ? 'rounded-0' : ''"
      >
        <v-img
          class="flex-grow-0"
          height="160"
          :src="imageVariant(part.crag.attachments.cover, { fit: 'scale-down', width: 720, height: 720 })"
          cover
        />
        <div class="flex-grow-1 d-flex flex-column justify-space-between">
          <div class="flex-grow-0">
            <v-card-title>
              {{ part.crag.name }}
            </v-card-title>
            <v-card-subtitle
            >
              <div v-html="$t('components.dailyCrosses.iMade', { count: part.ascents.length, ago: dateFromNow(part.date), date: humanizeDate(part.date) })" />
            </v-card-subtitle>
          </div>

          <v-card-text
            class="flex-grow-1 overflow-y-auto"
          >
            <crag-route-small-line
              v-for="(ascent, routeIndex) in part.ascents"
              :key="`route-index-${routeIndex}`"
              :route="ascent.crag_route"
            />
          </v-card-text>

          <v-card-actions
            class="flex-grow-0"
          >
            <v-spacer />
            <v-btn
              color="primary"
              variant="text"
              @click="closeDialogue()"
            >
              {{ $t('actions.close') }}
            </v-btn>
          </v-card-actions>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { DateHelpers } from '~/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import CragRouteSmallLine from '~/components/cragRoutes/CragRouteSmallLine'

export default {
  name: 'DailyAscentsPart',
  components: { CragRouteSmallLine },
  mixins: [DateHelpers, ImageVariantHelpers],

  props: {
    part: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      isMobile: false,
      dialog: false
    }
  },

  watch: {
    $route (newVal, oldVal) {
      if (oldVal.query?.dialog === 'true') {
        this.dialog = false
      }
    }
  },

  mounted () {
    this.isMobile = window.innerWidth < 600
  },

  methods: {
    openDialogue () {
      this.dialog = true
      this.$router.push(
        {
          path: this.$route.fullPath,
          query: {
            dialog: true
          }
        }
      )
    },

    closeDialogue () {
      this.dialog = false
      this.$router.push(
        {
          path: this.$route.path
        }
      )
    }
  }
}
</script>

<style lang="scss" scoped>
.daily-ascent-crag {
  position: relative;
  .v-img {
    border-radius: 15px;
  }
  .daily-ascent-crag-description {
    position: absolute;
    font-weight: bold;
    bottom: 0;
    width: 100%;
    padding: 5px 10px;
  }
}
</style>
