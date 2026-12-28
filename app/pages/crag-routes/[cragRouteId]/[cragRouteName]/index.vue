<template>
  <div>
    <page-header
      :title="cragRoute?.name || ''"
      :back-to="cragRoute?.crag?.app_path"
    />
    <div v-if="cragRoutePending">
      <v-container>
        <v-skeleton-loader
          class="mx-auto"
          type="image, table-heading, divider, list-item-three-line, actions"
        />
      </v-container>
    </div>

    <div
      v-else
      class="crag-route-card mb-10"
    >
      <v-card>
        <crag-route-head :crag-route="cragRoute" />
        <v-container>
          <client-only>
            <crag-grade-protection-action-required :crag="cragRoute.crag" />
          </client-only>
          <crag-route-description :crag-route="cragRoute" />
        </v-container>
      </v-card>

      <client-only>
        <!-- Ascents -->
        <v-card
          v-if="$auth.loggedIn"
          class="mt-5"
        >
          <v-container>
            <p>
              <v-icon start>
                {{ mdiCheckAll }}
              </v-icon>
              {{ $t('components.myAscent.inMyLogBook') }}
            </p>
            <crag-route-ascent :crag-route="cragRoute" />
          </v-container>
        </v-card>
      </client-only>

      <!-- Comments -->
      <v-card class="mt-5">
        <v-container>
          <crag-route-comments :crag-route="cragRoute" />
        </v-container>
      </v-card>

      <!-- Photos -->
      <v-card class="mt-5">
        <v-container>
          <crag-route-photos lg-col="4" :crag-route="cragRoute" />
        </v-container>
      </v-card>

      <!-- Videos -->
      <v-card class="mt-5">
        <v-container>
          <crag-route-videos lg-col="4" :crag-route="cragRoute" />
        </v-container>
      </v-card>

      <v-row>
        <v-col cols="12">
          <version-information
            :object="cragRoute"
            object-type="cragRoute"
          />
        </v-col>
      </v-row>
    </div>
  </div>
</template>

<script>
import { mdiCheckAll } from '@mdi/js'
import { CragRouteConcern, useCragRouteConcern } from '~/concerns/CragRouteConcern'
import PageHeader from '~/components/layouts/PageHeader'
import CragRouteHead from '~/components/cragRoutes/layout/CragRouteHead'
import CragRouteDescription from '~/components/cragRoutes/CragRouteDescription'
import CragRouteComments from '~/components/cragRoutes/CragRouteComments'
import CragRoutePhotos from '~/components/cragRoutes/CragRoutePhotos'
import CragRouteVideos from '~/components/cragRoutes/CragRouteVideos'
import CragRouteAscent from '~/components/cragRoutes/CragRouteAscent'
import VersionInformation from '~/components/ui/VersionInformation'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import CragGradeProtectionActionRequired from '~/components/crags/CragGradeProtectionActionRequired'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: {
    PageHeader,
    CragGradeProtectionActionRequired,
    VersionInformation,
    CragRouteAscent,
    CragRouteVideos,
    CragRoutePhotos,
    CragRouteComments,
    CragRouteDescription,
    CragRouteHead
  },
  mixins: [CragRouteConcern, ImageVariantHelpers],

  setup () {
    return {
      ...useCragRouteConcern(),
      mdiCheckAll
    }
  },

  head () {
    return {
      title: this.cragMetaTitle,
      meta: [
        { name: 'description', content: this.cragMetaDescription },
        { property: 'og:title', content: this.cragMetaTitle },
        { property: 'og:description', content: this.cragMetaDescription },
        { property: 'og:image', content: this.cragMetaImage },
        { property: 'og:url', content: this.cragMetaUrl }
      ]
    }
  },

  computed: {
    cragMetaTitle () {
      return this.$t(
        'meta.cragRoutes.cragRoute.title',
        {
          name: this.cragRoute?.name,
          grade: this.cragRoute?.grade_to_s,
          cragName: this.cragRoute?.crag?.name
        }
      )
    },
    cragMetaDescription () {
      return this.$t(
        'meta.cragRoutes.cragRoute.description',
        {
          name: this.cragRoute?.name,
          grade: this.cragRoute?.grade_to_s,
          type: this.$t(`models.climbs.${this.cragRoute?.climbing_type}`),
          cragName: this.cragRoute?.crag?.name
        }
      )
    },
    cragMetaImage () {
      if (this.cragRoute && this.cragRoute.photo.attachments.picture.attached) {
        return this.imageVariant(this.cragRoute.photo.attachments.picture, { fit: 'scale-down', height: 1920, width: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    cragMetaUrl () {
      return `${AppEnv.appUrl}${this.cragRoute?.app_path}`
    }
  }
}
</script>

<style lang="scss" scoped>
.crag-route-card {
  margin-left: auto;
  margin-right: auto;
  max-width: 1000px;
}
</style>
