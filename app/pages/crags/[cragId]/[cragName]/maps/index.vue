<template>
  <div>
    <div>
      <client-only>
        <div
          v-if="$auth.loggedIn"
          class="mt-2 mb-2"
        >
          <v-btn
            variant="outlined"
            size="small"
            color="primary"
            :to="`${crag.app_path}/maps/edit`"
          >
            <v-icon start>
              {{ mdiParking }}
            </v-icon>
            {{ $t('actions.addPark') }}
          </v-btn>
          <v-btn
            variant="outlined"
            size="small"
            color="primary"
            :to="`${crag.app_path}/maps/edit`"
          >
            <v-icon start>
              {{ mdiWalk }}
            </v-icon>
            {{ $t('actions.addApproach') }}
          </v-btn>
        </div>
      </client-only>

      <div v-if="approaches.length > 0" class="mb-7">
        <p class="mt-5 mb-4">
          <v-icon size="small" class="mr-1">
            {{ mdiWalk }}
          </v-icon>
          {{ $t('components.approach.cardTitle') }}
        </p>
        <div
          v-for="(approach, index) in approaches"
          :key="`approach-${index}`"
          class="mt-4"
        >
          <approach-card :approach="approach" />
        </div>
      </div>
    </div>

    <!-- Map -->
    <v-card>
      <v-card-title>
        <h2 class="h2-title-in-card-title">
          <v-icon start class="mr-1">
            {{ mdiMap }}
          </v-icon>
          {{ $t('components.map.title') }}
        </h2>
        <v-spacer />
        <client-only>
          <v-btn
            v-if="$auth.loggedIn"
            variant="outlined"
            :to="`${crag.app_path}/maps/edit`"
          >
            {{ $t('actions.editMapElements') }}
          </v-btn>
        </client-only>
      </v-card-title>
      <v-card-text class="full-height">
        <v-img
          class="rounded"
          height="100%"
          width="100%"
          :src="imageVariant(crag.attachments.static_map, { fit: 'scale-down', height: 1920, width: 1920 })"
          cover
        >
          <v-row
            class="fill-height ma-0 align-center justify-center"
          >
            <v-col class="text-center">
              <div>
                <v-btn
                  elevation="0"
                  rounded
                  size="large"
                  color="primary"
                  :to="`/maps/crags?lat=${crag.latitude}&lng=${crag.longitude}&zoom=16&crag_id=${crag.id}`"
                >
                  {{ $t('actions.seeMap') }}
                </v-btn>
              </div>
              <div>
                <small
                  class="d-inline-block font-weight-bold px-4 px-3 rounded mt-1 v-theme--dark"
                  style="background-color: rgba(255, 255, 255, 0.4)"
                >
                  {{ $t('models.park.names') }} · {{ $t('models.rockBar.sunshine') }} · {{ $t('components.approach.names') }}
                </small>
              </div>
            </v-col>
          </v-row>
        </v-img>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mdiParking, mdiWalk, mdiMap } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import ApproachCard from '~/components/approaches/ApproachCard'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  name: 'CragMapDetailsView',
  components: { ApproachCard },
  mixins: [ImageVariantHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiParking,
      mdiWalk,
      mdiMap
    }
  },

  data () {
    return {
      geoJsons: null,
      approaches: [],
      cragMapMetaTitle: this.$t('metaTitle', {
        name: this.crag?.name,
        region: this.crag?.region
      }),
      cragMapMetaDescription: this.$t('metaDescription', {
        name: this.crag?.name,
        region: this.crag?.region,
        city: this.crag?.city
      })
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'La carte de {name}, escalade en {region}',
        metaDescription: "La carte de {name} : site d'escalade à {city} en {region}"
      },
      en: {
        metaTitle: 'Map of {name}, climb in {region}',
        metaDescription: 'Map of {name} : climbing crag in {city} in {region}'
      }
    }
  },

  head () {
    return {
      titleTemplate: this.cragMapMetaTitle,
      meta: [
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.cragMapMetaTitle
        },
        {
          hid: 'description',
          name: 'description',
          content: this.cragMapMetaDescription
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.cragMapMetaDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.crag.app_path}/maps`
        }
      ]
    }
  },

  mounted () {
    this.getApproaches()
  },

  methods: {
    getApproaches () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/approaches`)
        .then((resp) => {
          for (const approach of resp.data) {
            this.approaches.push(approach)
          }
        })
    }
  }
}
</script>
