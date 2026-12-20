<template>
  <v-card class="full-height">
    <v-card-title>
      <h2 class="h2-title-in-card-title">
        <v-icon start color="primary">
          {{ mdiAccountGroup }}
        </v-icon>
        {{ $t('components.partner.around') }}
      </h2>
    </v-card-title>
    <v-card-text>
      <!-- Loading climbers -->
      <div
        v-if="loadingClimber"
        class="climbers-around-skeleton"
      >
        <v-skeleton-loader
          class="d-inline-block mr-2"
          type="avatar, text"
          width="50"
        />
        <v-skeleton-loader
          class="d-inline-block mr-2"
          type="avatar, text"
          width="50"
        />
        <v-skeleton-loader
          class="d-inline-block"
          type="avatar, text"
          width="50"
        />
      </div>

      <!-- Climbers list -->
      <div v-else>
        <div v-if="climbers.length > 0">
          <v-card
            v-for="(climber, index) in limitedClimbers"
            :key="`around-climber-${index}`"
            class="d-inline-block text-center mb-2 pa-1 pt-2 text-center light-primary-hoverable"
            style="width: 80px"
            :to="climber.app_path"
            aria-haspopup="dialog"
            elevation="0"
            @click.capture="previewLinkClick($event, 'user', climber.uuid)"
          >
            <v-avatar size="40">
              <v-img :src="imageVariant(climber.attachments.avatar, { fit: 'crop', width: 100, height: 100 })" cover />
            </v-avatar>
            <p class="text-truncate">
              {{ climber.first_name }}
            </p>
          </v-card>
          <v-card
            v-if="(climbers.length - limit) > 0"
            class="d-inline-block text-center mb-2 pa-1 pt-2 text-center light-primary-hoverable"
            style="width: 75px"
            elevation="0"
            @click="limit = climbers.length"
          >
            <v-avatar size="40">
              <span class="font-weight-bold">
                +{{ (climbers.length - limit) }}
              </span>
            </v-avatar>
            <p class="text-truncate text-disabled">
              {{ $t('common.seeMore') }}
            </p>
          </v-card>
        </div>
        <div
          v-else
          class="text-center"
        >
          <p
            class="text-disabled mb-4"
            v-html="$t('components.partner.noClimbers')"
          />
          <v-btn
            variant="text"
            color="primary"
            size="small"
            to="/about/partner-search"
          >
            {{ $t('common.pages.partner.title') }}
          </v-btn>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mdiAccountGroup, mdiMap } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

export default {
  name: 'ClimbersAround',
  mixins: [ImageVariantHelpers, PreviewDialogHelpers],
  props: {
    latitude: {
      type: [Number, String],
      required: true
    },
    longitude: {
      type: [Number, String],
      required: true
    }
  },

  setup () {
    return {
      mdiAccountGroup,
      mdiMap
    }
  },

  data () {
    return {
      climbersDialog: false,
      limit: 9,
      loadingClimber: true,
      distance: 15,
      climbers: []
    }
  },

  computed: {
    limitedClimbers () {
      const climbers = []
      let loop = 0
      for (const climber of this.climbers) {
        loop++
        if (loop > this.limit) { continue }
        climbers.push(climber)
      }
      return climbers
    }
  },

  mounted () {
    this.getPartnersAround()
  },

  methods: {
    getPartnersAround () {
      this.loadingClimber = true
      new OblykApi(this.$axios, this.$auth)
        .get('/partners/partners_around', {
          latitude: this.latitude,
          longitude: this.longitude,
          distance: this.distance
        })
        .then((resp) => {
          this.climbers = []
          for (const user of resp.data) {
            this.climbers.push(user)
          }
        })
        .finally(() => {
          this.loadingClimber = false
        })
    }
  }
}
</script>

<style lang="scss" scoped>
/* By default the bones have margins: they would overflow the width set on each skeleton */
.climbers-around-skeleton :deep(.v-skeleton-loader__bone) {
  margin: 0;
}

.climbers-around-skeleton :deep(.v-skeleton-loader__text) {
  margin-top: 8px;
}
</style>
