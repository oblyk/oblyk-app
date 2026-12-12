<template>
  <div
    v-if="cragRoute"
    class="crag-route-preview"
  >
    <crag-route-head :crag-route="cragRoute" />
    <div class="px-3 pt-1">
      <crag-grade-protection-action-required
        :crag="cragRoute.crag"
        :get-routes-callback="getCragRoute"
      />
      <crag-route-description :crag-route="cragRoute" />
      <crag-route-ascent
        v-if="$auth.loggedIn"
        :crag-route="cragRoute"
      />
      <v-divider class="mt-5 mb-5" />
      <crag-route-comments :crag-route="cragRoute" />
      <v-divider class="mt-5 mb-5" />
      <crag-route-photos
        :crag-route="cragRoute"
        lg-col="6"
      />
      <v-divider class="mt-5 mb-5" />
      <crag-route-videos
        :crag-route="cragRoute"
        lg-col="6"
      />
      <version-information
        class="mt-4"
        :object="cragRoute"
        object-type="cragRoute"
      />
    </div>
  </div>
</template>

<script>
import OblykApi from '~/services/oblyk-api/OblykApi'
import CragRouteHead from '~/components/cragRoutes/layout/CragRouteHead'
import CragRouteDescription from '~/components/cragRoutes/CragRouteDescription'
import CragRouteComments from '~/components/cragRoutes/CragRouteComments'
import CragRoutePhotos from '~/components/cragRoutes/CragRoutePhotos'
import CragRouteVideos from '~/components/cragRoutes/CragRouteVideos'
import CragRouteAscent from '~/components/cragRoutes/CragRouteAscent'
import VersionInformation from '~/components/ui/VersionInformation'
import CragGradeProtectionActionRequired from '~/components/crags/CragGradeProtectionActionRequired'

// Contenu de l'aperçu d'une voie (?preview_dialog=crag_route:<id>), affiché par PreviewDialog.
// Charge la voie puis émet `loaded` (ou `error`) pour que PreviewDialog retire son logo de chargement.
export default {
  name: 'CragRoutePreview',
  components: {
    CragGradeProtectionActionRequired,
    VersionInformation,
    CragRouteAscent,
    CragRouteVideos,
    CragRoutePhotos,
    CragRouteComments,
    CragRouteDescription,
    CragRouteHead
  },

  props: {
    cragRouteId: {
      type: [String, Number],
      required: true
    }
  },

  emits: ['loaded', 'error'],

  data () {
    return {
      cragRoute: null
    }
  },

  mounted () {
    this.getCragRoute()
  },

  methods: {
    getCragRoute () {
      new OblykApi(this.$axios, this.$auth)
        .get(`/public/crag_routes/${this.cragRouteId}`)
        .then((resp) => {
          this.cragRoute = resp.data
          this.$emit('loaded')
        })
        .catch((err) => {
          this.$emit('error', err)
        })
    }
  }
}
</script>
