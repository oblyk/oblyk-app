<template>
  <div>
    <page-header
      :title="$t('common.pages.find.guideBooks.title')"
      back-to="/outdoor"
    />
    <v-container>
      <h1 class="text-center mt-7 mb-1">
        {{ $t('common.pages.find.guideBooks.title') }}
      </h1>
      <p class="mb-12 text-center text-disabled" v-html="$t('common.pages.find.guideBooks.intro')" />

      <v-row>
        <!-- Guide book maps -->
        <v-col cols="12" md="6" lg="4">
          <v-hover>
            <template #default="{ isHovering, props }">
              <v-card
                class="rounded-lg smooth-elevation h-100"
                to="/maps/guide-book-papers"
                v-bind="props"
                :elevation="isHovering ? 20 : 0"
              >
                <v-img
                  src="/images/guide-book-map.jpg"
                  alt="Carte avec des couvertures de topos"
                  max-height="300"
                  aspect-ratio="1"
                  cover
                >
                  <v-row
                    class="fill-height align-center justify-center"
                  >
                    <v-btn
                      class="mx-2"
                      icon
                      size="x-large"
                      elevation="5"
                      color="rgba(255,255,255,0.3)"
                    >
                      <v-icon
                        color="rgba(0,0,0,0.65)"
                        size="x-large"
                      >
                        {{ mdiMapMarkerRadius }}
                      </v-icon>
                    </v-btn>
                  </v-row>
                </v-img>
                <h2 class="text-center mt-2 pb-0 text-headline-small">
                  {{ $t('common.pages.find.guideBooks.map.title') }}
                </h2>
                <v-card-text class="pt-1">
                  <p class="text-center mb-4">
                    {{ $t('common.pages.find.guideBooks.map.explain') }}
                  </p>
                </v-card-text>
              </v-card>
            </template>
          </v-hover>
        </v-col>

        <!-- Around city -->
        <v-col cols="12" md="6" lg="4">
          <v-hover>
            <template #default="{ isHovering, props }">
              <v-card
                class="rounded-lg smooth-elevation h-100"
                to="/guide-book-papers/find"
                v-bind="props"
                :elevation="isHovering ? 20 : 0"
              >
                <v-img
                  src="/images/around-city.jpg"
                  alt="ville d'Albarracín"
                  max-height="300"
                  aspect-ratio="1"
                  cover
                >
                  <v-row
                    class="fill-height align-center justify-center"
                  >
                    <v-btn
                      class="mx-2"
                      icon
                      size="x-large"
                      elevation="5"
                      color="rgba(255,255,255,0.3)"
                    >
                      <v-icon
                        color="rgba(0,0,0,0.65)"
                        size="x-large"
                      >
                        {{ mdiMapMarkerRadius }}
                      </v-icon>
                    </v-btn>
                  </v-row>
                </v-img>
                <h2 class="text-center mt-2 pb-0 text-headline-small">
                  {{ $t('common.pages.find.guideBooks.aroundCity.title') }}
                </h2>
                <v-card-text class="pt-1">
                  <p class="text-center mb-4">
                    {{ $t('common.pages.find.guideBooks.aroundCity.explain') }}
                  </p>
                </v-card-text>
              </v-card>
            </template>
          </v-hover>
        </v-col>

        <!-- New guide books -->
        <v-col cols="12" md="6" lg="4">
          <v-hover>
            <template #default="{ isHovering, props }">
              <v-card
                class="rounded-lg smooth-elevation h-100"
                to="/library"
                v-bind="props"
                :elevation="isHovering ? 20 : 0"
              >
                <v-img
                  src="/images/new-guide-book.jpg"
                  max-height="300"
                  aspect-ratio="1"
                  alt="ville d'Albarracín"
                  cover
                >
                  <v-row
                    class="fill-height align-center justify-center"
                  >
                    <v-btn
                      class="mx-2"
                      icon
                      size="x-large"
                      elevation="5"
                      color="rgba(255,255,255,0.3)"
                    >
                      <v-icon
                        color="rgba(0,0,0,0.65)"
                        size="x-large"
                      >
                        {{ mdiAlertDecagram }}
                      </v-icon>
                    </v-btn>
                  </v-row>
                </v-img>
                <h2 class="text-center mt-2 pb-0 text-headline-small">
                  {{ $t('common.pages.find.guideBooks.new.title') }}
                </h2>
                <v-card-text class="pt-1">
                  <p class="text-center mb-4">
                    {{ $t('common.pages.find.guideBooks.new.explain') }}
                  </p>
                </v-card-text>
              </v-card>
            </template>
          </v-hover>
        </v-col>

        <!-- Guide books features -->
        <v-col cols="12" md="6" lg="4">
          <v-hover>
            <template #default="{ isHovering, props }">
              <v-card
                class="rounded-lg smooth-elevation h-100"
                to="/guide-books/features"
                v-bind="props"
                :elevation="isHovering ? 20 : 0"
              >
                <v-img
                  src="/images/advanced-search.jpg"
                  max-height="300"
                  aspect-ratio="1"
                  alt="Haut d'une page de topo avec des informations sur l'orientation"
                  cover
                >
                  <v-row
                    class="fill-height align-center justify-center"
                  >
                    <v-btn
                      class="mx-2"
                      icon
                      size="x-large"
                      elevation="5"
                      color="rgba(255,255,255,0.3)"
                    >
                      <v-icon
                        color="rgba(0,0,0,0.65)"
                        size="x-large"
                      >
                        {{ mdiTools }}
                      </v-icon>
                    </v-btn>
                  </v-row>
                </v-img>
                <h2 class="text-center mt-2 pb-0 text-headline-small">
                  {{ $t('common.pages.find.guideBooks.andMore.title') }}
                </h2>
                <v-card-text class="pt-1">
                  <p class="text-center mb-4">
                    {{ $t('common.pages.find.guideBooks.andMore.explain') }}
                  </p>
                </v-card-text>
              </v-card>
            </template>
          </v-hover>
        </v-col>
      </v-row>
      <find-something-else exclude="guide-books" />
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { mdiTools, mdiMapMarkerRadius, mdiAlertDecagram } from '@mdi/js'
import AppFooter from '~/components/layouts/AppFooter'
import FindSomethingElse from '~/components/find/FindSomethingElse'
import PageHeader from '~/components/layouts/PageHeader'

export default {
  components: { PageHeader, FindSomethingElse, AppFooter },
  setup () {
    return {
      mdiTools,
      mdiMapMarkerRadius,
      mdiAlertDecagram
    }
  },

  head () {
    return {
      title: this.$t('meta.find.guideBooks.title'),
      meta: [
        { name: 'description', content: this.$t('meta.find.guideBooks.description') },
        { property: 'og:title', content: this.$t('meta.find.guideBooks.title') },
        { property: 'og:description', content: this.$t('meta.find.guideBooks.description') }
      ]
    }
  }
}
</script>
