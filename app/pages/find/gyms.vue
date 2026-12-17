<template>
  <div>
    <page-header
      :title="$t('common.pages.find.gyms.title')"
      back-to="/indoor"
    />
    <v-container>
      <h1 class="text-center mt-7 mb-1">
        {{ $t('common.pages.find.gyms.title') }}
      </h1>
      <p class="mb-12 text-center text-disabled" v-html="$t('common.pages.find.gyms.intro')" />

      <v-row>
        <!-- Crags map -->
        <v-col cols="12" md="6" lg="4">
          <v-hover>
            <template #default="{ isHovering, props }">
              <v-card
                class="rounded-lg smooth-elevation h-100"
                to="/maps/gyms"
                v-bind="props"
                :elevation="isHovering ? 20 : 0"
              >
                <v-img
                  src="/images/gym-map.jpg"
                  alt="extait d'une carte"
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
                        {{ mdiMap }}
                      </v-icon>
                    </v-btn>
                  </v-row>
                </v-img>
                <h2 class="text-center mt-2 pb-0 text-headline-small">
                  {{ $t('common.pages.find.gyms.map.title') }}
                </h2>
                <v-card-text class="pt-1">
                  <p class="text-center mb-4">
                    {{ $t('common.pages.find.gyms.map.explain') }}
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
                to="/escalade-en/france"
                v-bind="props"
                :elevation="isHovering ? 20 : 0"
              >
                <v-img
                  src="/images/around-city.jpg"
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
                        {{ mdiMapMarkerRadius }}
                      </v-icon>
                    </v-btn>
                  </v-row>
                </v-img>
                <h2 class="text-center mt-2 pb-0 text-headline-small">
                  {{ $t('common.pages.find.gyms.aroundCity.title') }}
                </h2>
                <v-card-text class="pt-1">
                  <p class="text-center mb-4">
                    {{ $t('common.pages.find.gyms.aroundCity.explain') }}
                  </p>
                </v-card-text>
              </v-card>
            </template>
          </v-hover>
        </v-col>
        <!-- Create my gym guide book -->
        <v-col cols="12" md="6" lg="4">
          <v-hover>
            <template #default="{ isHovering, props }">
              <v-card
                class="rounded-lg smooth-elevation h-100"
                to="/about/indoor?back_to=/find/gyms"
                v-bind="props"
                :elevation="isHovering ? 20 : 0"
              >
                <v-img
                  src="/images/indoor/indoor-presentation-banner.webp"
                  max-height="300"
                  aspect-ratio="1"
                  alt="topo d'une salle d'escalade"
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
                        {{ mdiPlusBoxOutline }}
                      </v-icon>
                    </v-btn>
                  </v-row>
                </v-img>
                <h2 class="text-center mt-2 pb-0 text-headline-small">
                  {{ $t('common.pages.find.gyms.createGuideBook.title') }}
                </h2>
                <v-card-text class="pt-1">
                  <p class="text-center mb-4">
                    {{ $t('common.pages.find.gyms.createGuideBook.explain') }}
                  </p>
                </v-card-text>
              </v-card>
            </template>
          </v-hover>
        </v-col>
      </v-row>
      <find-something-else exclude="gyms" />
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { mdiMap, mdiMagnifyExpand, mdiMapMarkerRadius, mdiPlusBoxOutline } from '@mdi/js'
import AppFooter from '~/components/layouts/AppFooter'
import FindSomethingElse from '~/components/find/FindSomethingElse'
import PageHeader from '~/components/layouts/PageHeader'

export default {
  components: { PageHeader, FindSomethingElse, AppFooter },
  setup () {
    return {
      mdiMap,
      mdiMagnifyExpand,
      mdiMapMarkerRadius,
      mdiPlusBoxOutline
    }
  },

  head () {
    return {
      title: this.$t('meta.find.gyms.title'),
      meta: [
        { name: 'description', content: this.$t('meta.find.gyms.description') },
        { property: 'og:title', content: this.$t('meta.find.gyms.title') },
        { property: 'og:description', content: this.$t('meta.find.gyms.description') }
      ]
    }
  }
}
</script>
