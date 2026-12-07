<!-- Port Vuetify 4 de components/crags/CragDescription.vue.
     Non portés (PoC) : GoToCragModal (itinéraire) et QrCodeBtn (dépendance @chenfengyuan/vue-qrcode) -->
<template>
  <v-sheet class="pa-4 rounded">
    <v-row>
      <!-- Information -->
      <v-col cols="12" md="6">
        <h2 class="h2-title-in-card-title mb-5">
          <v-icon :icon="mdiInformation" start color="primary" />
          {{ $t('components.crag.information') }}
        </h2>

        <!-- Alerts list-->
        <alert-list
          :object-id="crag.id"
          object-type="Crag"
        />

        <v-row>
          <!-- Climbing type -->
          <v-col cols="12" md="6">
            <description-line
              :icon="mdiTerrain"
              :item-title="$t('models.crag.climbing_types')"
            >
              <template #content>
                <climbing-style-crag-chips
                  :crag="crag"
                />
              </template>
            </description-line>
          </v-col>

          <!-- Lines -->
          <v-col cols="12" md="6">
            <description-line
              :icon="mdiSourceBranch"
              :item-title="$t('components.crag.lines')"
            >
              <template #content>
                <div v-if="crag.routes_figures.route_count > 0">
                  <span class="text-lowercase">
                    <strong>{{ crag.routes_figures.route_count }}</strong> {{ $t('components.crag.lines') }}
                  </span>
                  <span
                    v-if="crag.routes_figures.route_count > 0"
                    class="text-lowercase"
                    v-html="$t('components.crag.rangingFrom', {
                      min: crag.routes_figures.grade.min_text,
                      max: crag.routes_figures.grade.max_text
                    })"
                  />
                  <v-btn
                    :to="`${crag.app_path}/routes`"
                    size="small"
                    variant="outlined"
                    :append-icon="mdiArrowRight"
                    class="ml-1 vertical-align-bottom"
                  >
                    {{ $t('actions.see') }}
                  </v-btn>
                </div>
                <p
                  v-else
                  class="mb-0 text-disabled"
                >
                  {{ $t('common.noInformation') }}
                </p>
              </template>
            </description-line>
          </v-col>

          <!-- Orientations -->
          <v-col cols="6">
            <description-line
              :icon="mdiCompass"
              :item-title="$t('components.crag.orientations')"
              :item-value="crag.orientations.map((orientation) => { return $t(`models.crag.${orientation}`) }).join(', ')"
            >
              <template #content>
                <compass
                  size="1.4em"
                  :orientations="crag.orientations"
                  class="mr-2 vertical-align-sub"
                />
                <span
                  v-if="crag.orientations.length === 0"
                  class="text-disabled"
                >
                  {{ $t('common.noInformation') }}
                </span>
                <strong v-if="crag.orientations.length > 0 && crag.orientations.length < 8">
                  {{ crag.orientations.map((orientation) => { return $t(`models.crag.${orientation}`) }).join(', ') }}
                </strong>
                <strong v-if="crag.orientations.length === 8">
                  {{ $t('models.orientations.all') }}
                </strong>
              </template>
            </description-line>
          </v-col>

          <!-- Elevation -->
          <v-col
            v-if="crag.elevation"
            cols="6"
          >
            <description-line
              :icon="mdiArrowExpandUp"
              :item-title="$t('components.crag.elevation')"
              :item-value="`${parseInt(crag.elevation)} ${$t('common.meters')}`"
            />
          </v-col>

          <!-- Rocks -->
          <v-col cols="6">
            <description-line
              :icon="mdiDiamond"
              :item-title="$t('models.crag.rocks')"
              :item-value="crag.rocks.map((rock) => { return $t(`models.rocks.${rock}`) }).join(', ')"
            />
          </v-col>

          <!-- Seasons -->
          <v-col cols="6">
            <description-line
              :icon="mdiLeafMaple"
              :item-title="$t('models.crag.seasons')"
            >
              <template #content>
                <seasons :seasons="crag.seasons" />
              </template>
            </description-line>
          </v-col>

          <!-- Rain -->
          <v-col cols="12" md="6">
            <description-line
              :icon="mdiWeatherPouring"
              :item-title="$t('models.crag.rain')"
              :item-value="crag.rain ? $t(`models.rains.${crag.rain}`) : null"
            />
          </v-col>

          <!-- Areas -->
          <v-col
            v-if="crag.areas?.length > 0"
            cols="12"
            md="6"
          >
            <description-line
              :icon="mdiUngroup"
              :item-title="$t('components.crag.group')"
            >
              <template #content>
                <div>
                  <nuxt-link
                    v-for="area in crag.areas"
                    :key="`area-${area.id}`"
                    :to="area.app_path"
                  >
                    <v-chip
                      size="small"
                      class="mr-1"
                    >
                      {{ area.name }}
                    </v-chip>
                  </nuxt-link>
                  <client-only>
                    <v-btn
                      v-if="$auth.loggedIn"
                      :title="$t('components.crag.addOnArea')"
                      :icon="mdiPlus"
                      size="x-small"
                      :to="`${crag.app_path}/add-on-area`"
                    />
                  </client-only>
                </div>
              </template>
            </description-line>
          </v-col>

          <!-- Approach time -->
          <v-col cols="12">
            <description-line
              :icon="mdiWalk"
              item-title="Temps d'approche"
            >
              <template #content>
                <strong v-if="crag.approaches.min_time !== crag.approaches.max_time">
                  de {{ crag.approaches.min_time }} à {{ crag.approaches.max_time }} minutes.
                </strong>
                <strong v-if="crag.approaches.min_time !== null && crag.approaches.min_time === crag.approaches.max_time">
                  {{ crag.approaches.min_time }} minutes.
                </strong>
                <span
                  v-if="crag.approaches.min_time === null"
                  class="text-disabled"
                >
                  {{ $t('common.noInformation') }}
                </span>
                <v-btn
                  v-if="crag.approaches.min_time !== null"
                  :to="`${crag.app_path}/maps`"
                  size="small"
                  variant="outlined"
                  :append-icon="mdiArrowRight"
                  class="vertical-align-bottom"
                >
                  {{ $t('actions.see') }}
                </v-btn>
              </template>
            </description-line>
          </v-col>
        </v-row>
      </v-col>

      <!-- Map -->
      <v-col cols="12" md="6">
        <h2 class="h2-title-in-card-title mb-2">
          <v-icon :icon="mdiMap" start color="primary" />
          {{ $t('components.crag.locationAndAccess') }}
        </h2>
        <div>
          <strong>GPS :</strong>
          {{ latLng }}
        </div>
        <div style="height: calc(100% - 85px); min-height: 400px">
          <v-img
            class="rounded"
            height="100%"
            width="100%"
            cover
            :src="imageVariant(crag.attachments.static_map, { fit: 'scale-down', height: 1080, width: 1080 })"
          >
            <v-row
              class="fill-height ma-0 h-100"
              align="center"
              justify="center"
            >
              <v-col class="text-center">
                <div>
                  <v-btn
                    variant="flat"
                    color="primary"
                    rounded="xl"
                    size="large"
                    :to="`/maps/crags?lat=${crag.latitude}&lng=${crag.longitude}&zoom=16&crag_id=${crag.id}`"
                  >
                    {{ $t('actions.seeMap') }}
                  </v-btn>
                </div>
                <div>
                  <small
                    class="d-inline-block font-weight-bold px-4 px-3 rounded mt-1"
                    style="background-color: rgba(255, 255, 255, 0.4)"
                  >
                    {{ $t('models.park.names') }} · {{ $t('models.rockBar.sunshine') }} · {{ $t('components.approach.names') }}
                  </small>
                </div>
              </v-col>
            </v-row>
          </v-img>
        </div>
      </v-col>
    </v-row>
  </v-sheet>
</template>

<script>
import {
  mdiInformation,
  mdiPlus,
  mdiTerrain,
  mdiDiamond,
  mdiLeafMaple,
  mdiSourceBranch,
  mdiCompass,
  mdiArrowExpandUp,
  mdiUngroup,
  mdiMap,
  mdiWalk,
  mdiWeatherPouring,
  mdiArrowRight
} from '@mdi/js'
import AlertList from '~/components/alerts/AlertList'
import DescriptionLine from '~/components/ui/DescriptionLine'
import Compass from '~/components/ui/Compass'
import Seasons from '~/components/ui/Seasons'
import ClimbingStyleCragChips from '~/components/crags/ClimbingStyleCragChips.vue'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'CragInfo',
  components: {
    ClimbingStyleCragChips,
    Seasons,
    Compass,
    DescriptionLine,
    AlertList
  },
  mixins: [ImageVariantHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      latLng: `${this.crag.latitude}, ${this.crag.longitude}`,

      mdiInformation,
      mdiPlus,
      mdiTerrain,
      mdiDiamond,
      mdiLeafMaple,
      mdiSourceBranch,
      mdiCompass,
      mdiArrowExpandUp,
      mdiUngroup,
      mdiMap,
      mdiWalk,
      mdiWeatherPouring,
      mdiArrowRight
    }
  }
}
</script>
