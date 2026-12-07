<template>
  <div v-if="crag">
    <crag-head :crag="crag" />

    <!-- Crag information, map, etc. -->
    <v-row class="mt-1">
      <v-col class="col-12">
        <crag-info :crag="crag" />
      </v-col>
    </v-row>
    <client-only>
      <v-row v-if="$auth.loggedIn">
        <hydrate-when-visible hydrate-on-visible>
          <v-col class="col-12">
            <crag-user-ascents
              v-if="$auth.loggedIn"
              :crag="crag"
            />
          </v-col>
        </hydrate-when-visible>
      </v-row>
    </client-only>

    <!-- Guide book and climbers around -->
    <hydrate-when-visible hydrate-on-visible>
      <v-row>
        <v-col class="col-12 col-md-7">
          <crag-guides-card :crag="crag" />
        </v-col>
        <v-col class="col-12 col-md-5">
          <!-- Around climbers -->
          <climbers-around
            :latitude="crag.latitude"
            :longitude="crag.longitude"
          />
        </v-col>
      </v-row>
    </hydrate-when-visible>

    <!-- Crag articles -->
    <hydrate-when-visible hydrate-on-visible>
      <v-row v-if="crag.articles_count > 0">
        <v-col cols="12">
          <crag-articles :crag="crag" />
        </v-col>
      </v-row>
    </hydrate-when-visible>

    <!-- Crag figures, graph, etc. -->
    <hydrate-when-visible hydrate-on-visible>
      <v-row v-if="crag.routes_figures.route_count > 0">
        <v-col
          v-intersect="loadCragFigures"
          cols="12"
        >
          <crag-figures
            v-if="cragFigures"
            :crag="crag"
          />
        </v-col>
      </v-row>
    </hydrate-when-visible>

    <!-- Crag comments -->
    <hydrate-when-visible hydrate-on-visible>
      <v-row>
        <v-col
          v-intersect="loadComments"
          cols="12"
        >
          <crag-comment
            v-if="comments"
            :crag="crag"
          />
        </v-col>
      </v-row>
    </hydrate-when-visible>

    <!-- Crag versions -->
    <hydrate-when-visible hydrate-on-visible>
      <v-row>
        <v-col cols="12">
          <version-information
            :object="crag"
            object-type="crag"
          />
        </v-col>
      </v-row>
    </hydrate-when-visible>
  </div>
</template>

<script>
import CragInfo from '@/components/crags/CragDescription'
import CragGuidesCard from '@/components/crags/CragGuidesCard'
import ClimbersAround from '~/components/partners/ClimbersAround'
import VersionInformation from '~/components/ui/VersionInformation'
import CragHead from '~/components/crags/layouts/CragHead.vue'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'
const CragArticles = defineAsyncComponent(() => import('@/components/crags/CragArticles'))
const CragUserAscents = defineAsyncComponent(() => import('~/components/crags/CragUserAscents'))
const CragComment = defineAsyncComponent(() => import('@/components/crags/CragComment'))
const CragFigures = defineAsyncComponent(() => import('~/components/crags/CragFigures'))

definePageMeta({ scrollToTop: true })
// Hydratation différée des blocs bas de page (remplace <lazy-hydrate when-visible>, vue-lazy-hydration)
const HydrateWhenVisible = defineLazyHydrationComponent('visible', () => import('~/components/ui/HydrateWhenVisible'))

export default {
  components: {
    HydrateWhenVisible,
    CragHead,
    VersionInformation,
    ClimbersAround,
    CragGuidesCard,
    CragInfo,
    CragArticles,
    CragUserAscents,
    CragFigures,
    CragComment
  },
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      cragFigures: false,
      comments: false
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.crag.app_path, page: this.$route.path })
  },

  methods: {
    loadCragFigures (isIntersecting) {
      if (isIntersecting) {
        this.cragFigures = true
      }
    },

    loadComments (isIntersecting) {
      if (isIntersecting) {
        this.comments = true
      }
    }
  }
}
</script>
