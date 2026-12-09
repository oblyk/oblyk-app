<template>
  <div>
    <v-card class="full-height rounded">
      <v-card-title>
        <h2 class="h2-title-in-card-title">
          <v-icon start>
            {{ mdiFormatListChecks }}
          </v-icon>
          {{ $t('components.logBook.myAscentsHere') }}
        </h2>
      </v-card-title>
      <v-card-text>
        <div v-if="loadingAscent">
          <v-skeleton-loader type="list-item-two-line" />
        </div>
        <div v-else>
          <v-row v-if="ascents.length">
            <v-col
              v-for="(ascent, routeIndex) in ascents"
              :key="`route-index-${routeIndex}`"
              class="pa-0"
              cols="12"
              md="6"
              lg="4"
            >
              <crag-route-small-line :route="ascent.crag_route" />
            </v-col>
          </v-row>
          <div
            v-else
            class="text-center pb-2"
          >
            <p class="text-disabled">
              {{ $t('components.logBook.IHaveNoAscents') }}
            </p>
          </div>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn
          elevation="0"
          color="primary"
          :to="`/ascents/outdoor/new?crag_id=${crag.id}`"
        >
          <v-icon start>
            {{ mdiPlusBoxOutline }}
          </v-icon>
          {{ $t('components.layout.appBar.addCross') }}
        </v-btn>
      </v-card-actions>
    </v-card>
    <crag-route-drawer
      v-if="ascents.length > 0"
    />
  </div>
</template>

<script>
import { mdiFormatListChecks, mdiPlusBoxOutline } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CragRouteSmallLine from '~/components/cragRoutes/CragRouteSmallLine'
const CragRouteDrawer = defineAsyncComponent(() => import('~/components/cragRoutes/CragRouteDrawer'))

export default {
  name: 'CragUserAscents',
  components: { CragRouteDrawer, CragRouteSmallLine },
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiFormatListChecks,
      mdiPlusBoxOutline
    }
  },

  data () {
    return {
      loadingAscent: true,
      limit: 3,
      ascents: []
    }
  },

  mounted () {
    this.getUserAscents()
  },

  methods: {
    getUserAscents () {
      this.loadingAscent = true
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/log_books/outdoors/ascents_of_crag', {
          crag_id: this.crag.id
        })
        .then((resp) => {
          this.ascents = []
          for (const ascent of resp.data) {
            this.ascents.push(ascent)
          }
        })
        .finally(() => {
          this.loadingAscent = false
        })
    }
  }
}
</script>
