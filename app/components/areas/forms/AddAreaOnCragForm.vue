<template>
  <div>
    <div class="mb-10">
      <area-search-form
        :callback="addArea"
        :linkable-result="false"
      />
    </div>

    <p class="text-decoration-underline mb-4">
      {{ $t('components.crag.areaAroundThisCrag') }} : {{ crag.name }}
    </p>

    <spinner v-if="loadingAroundAreas" :full-height="false" />

    <div v-if="!loadingAroundAreas">
      <div
        v-for="area in aroundAreas"
        :key="`around-area-${area.id}`"
        @click="addArea(area)"
      >
        <area-small-card
          class="mb-3"
          :area="area"
          :linkable="false"
        />
      </div>

      <p
        v-if="aroundAreas.length === 0"
        class="text-center text-disabled mb-4"
      >
        {{ $t('components.area.noAreaAround') }}
      </p>

      <p class="text-decoration-underline mt-10 mb-5">
        {{ $t('components.area.explainNewTopo') }}
      </p>

      <div class="text-right">
        <v-btn
          variant="text"
          color="primary"
          to="/areas/new"
        >
          <v-icon
            start
          >
            {{ mdiPlus }}
          </v-icon>
          {{ $t('actions.addArea') }}
        </v-btn>
      </div>
    </div>
    <close-form />
    <overlay-form :overlay="submitOverlay" />
  </div>
</template>

<script>
import { mdiPlus } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import Spinner from '@/components/layouts/Spiner'
import CloseForm from '@/components/forms/CloseForm'
import OverlayForm from '@/components/forms/OverlayForm'
import AreaSearchForm from '@/components/areas/forms/AreaSearchForm'
import AreaSmallCard from '@/components/areas/AreaSmallCard'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'AddAreaOnCragForm',
  components: { AreaSmallCard, AreaSearchForm, OverlayForm, CloseForm, Spinner },
  mixins: [FormHelpers],
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPlus
    }
  },

  data () {
    return {
      loadingAroundAreas: true,
      aroundAreas: []
    }
  },

  mounted () {
    this.getAreAround()
  },

  methods: {
    getAreAround () {
      this.loadingAroundAreas = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crags/${this.crag.id}/areas_around`, null, { cancelable: true })
        .then((resp) => {
          for (const area of resp.data) {
            this.aroundAreas.push(area)
          }
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'area')
        })
        .finally(() => {
          this.loadingAroundAreas = false
        })
    },

    addArea (area) {
      new OblykApi(this.$axios, this.$auth)
        .post(`/public/areas/${area.id}/add_crag`, { area: { crag_id: this.crag.id } })
        .then(() => {
          this.$router.push(this.crag.app_path)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'area')
        })
    }
  }
}
</script>
