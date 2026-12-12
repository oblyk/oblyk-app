<template>
  <div>
    <p class="mb-1 font-weight-medium">
      <v-icon color="primary" start class="vertical-align-top">
        {{ mdiAccountMultipleCheckOutline }}
      </v-icon>
      {{ $t('components.user.myPartnerSearch') }}
    </p>
    <v-sheet class="rounded pa-4">
      <v-row>
        <v-col cols="12" md="4" lg="2">
          <v-sheet
            class="px-7 text-center rounded-sm back-app-color"
            :class="figures.newClimbers > 0 ? 'py-4' : 'py-9'"
          >
            <p class="mb-n1 text-display-small">
              {{ loadingFigures ? '...' : figures.count }}
            </p>
            <p
              v-if="!loadingFigures"
              class="text-disabled"
            >
              {{ $t('common.climbers.shortWithoutCount', figures.count) }}
            </p>
            <div
              v-if="!loadingFigures && figures.newClimbers > 0"
              class="mt-2"
            >
              <v-chip
                color="red"
                class="font-weight-bold"
                variant="flat"
              >
                {{ $t('common.new', { count: figures.newClimbers }, figures.new_climbers) }} !
              </v-chip>
            </div>
          </v-sheet>
        </v-col>
        <v-col
          :class="$vuetify.display.mobile ? 'text-center' : ''"
        >
          <p class="mb-1 font-weight-bold">
            {{ $t('components.user.climbersActiveRecently') }}
          </p>
          <div v-if="loadingFigures">
            <v-skeleton-loader
              class="d-inline-block mr-4"
              type="avatar, text"
              width="100"
            />
            <v-skeleton-loader
              class="d-inline-block mr-4"
              type="avatar, text"
              width="100"
            />
            <v-skeleton-loader
              class="d-inline-block"
              type="avatar, text"
              width="100"
            />
          </div>
          <div v-else>
            <v-card
              v-for="(climber, index) in figures.lastClimbers"
              :key="`around-climber-${index}`"
              class="d-inline-block text-center mb-2 pa-1 pt-2 text-center light-primary-hoverable"
              style="width: 100px"
              :to="climber.app_path"
              aria-haspopup="dialog"
              elevation="0"
              @click.capture="previewLinkClick($event, 'user', climber.uuid)"
            >
              <v-avatar size="60">
                <v-img :src="imageVariant(climber.attachments.avatar, { fit: 'crop', height: 100, width: 100 })" cover />
              </v-avatar>
              <p class="text-truncate">
                {{ climber.first_name }}
              </p>
            </v-card>
            <v-card
              class="d-inline-block text-center mb-2 pa-1 pt-2 text-center light-primary-hoverable border"
              style="width: 100px"
              elevation="0"
              to="/home/search-climbers"
            >
              <v-avatar size="60">
                <v-icon
                  size="large"
                  color="primary"
                >
                  {{ mdiArrowRight }}
                </v-icon>
              </v-avatar>
              <p class="text-truncate font-weight-bold">
                {{ $t('common.seeAll') }}
              </p>
            </v-card>
          </div>
        </v-col>
        <v-col
          cols="12"
          md="2"
          lg="1"
          class="text-center"
        >
          <v-card
            width="100"
            class="d-inline-block light-primary-hoverable pt-2"
            to="/maps/climbers"
          >
            <v-btn
              icon
              variant="text"
            >
              <v-icon>
                {{ mdiMap }}
              </v-icon>
            </v-btn>
            <v-card-actions class="pt-0 justify-center">
              <small>
                {{ $t('common.map') }}
              </small>
            </v-card-actions>
          </v-card>
          <v-card
            width="100"
            class="d-inline-block light-primary-hoverable pt-2"
            to="/home/settings/partner?back_to=/community"
          >
            <v-btn
              icon
              variant="text"
            >
              <v-icon>
                {{ mdiCogOutline }}
              </v-icon>
            </v-btn>
            <v-card-actions class="pt-0 justify-center">
              <small>
                {{ $t('common.setting') }}
              </small>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-sheet>
  </div>
</template>

<script>
import { mdiAccountMultipleCheckOutline, mdiArrowRight, mdiMap, mdiCogOutline } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'

export default {
  name: 'MyPartnerFigures',
  mixins: [ImageVariantHelpers, PreviewDialogHelpers],

  setup () {
    return {
      mdiAccountMultipleCheckOutline,
      mdiArrowRight,
      mdiMap,
      mdiCogOutline
    }
  },

  data () {
    return {
      figures: {
        count: 0,
        newClimbers: 0,
        lastClimbers: []
      },
      loadingFigures: true
    }
  },

  mounted () {
    this.getFigures()
  },

  methods: {
    getFigures () {
      this.loadingFigures = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/partner_figures')
        .then((resp) => {
          const figures = resp.data
          const climbers = []
          for (const climber of figures.last_partners) {
            climbers.push(climber)
          }
          this.figures = {
            count: figures.count,
            newClimbers: figures.new_partners,
            lastClimbers: climbers
          }
        })
        .finally(() => {
          this.loadingFigures = false
        })
    }
  }
}
</script>
