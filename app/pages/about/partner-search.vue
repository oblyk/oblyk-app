<template>
  <div>
    <page-header
      :title="`${$t('common.pages.partner.title')}, ${$t('common.pages.partner.howIsWork').toLowerCase()}`"
      back-to="/community"
    />
    <v-container class="common-page-container">
      <h1 class="text-center mt-5">
        {{ $t('common.pages.partner.title') }}
      </h1>
      <h4 class="text-body-large text-center">
        {{ $t('common.pages.partner.howIsWork') }}
      </h4>
      <p class="text-center mt-10 mb-10">
        {{ $t('common.pages.partner.explain') }}
      </p>

      <div
        v-if="!$auth.loggedIn"
        class="mb-10"
      >
        <p class="text-center font-weight-bold mb-4">
          {{ $t('common.pages.partner.connect') }}
        </p>
        <p class="text-center mb-4">
          <v-btn
            variant="tonal"
            color="community"
            :to="`/sign-up?back_to=${$route.fullPath}`"
          >
            {{ $t('actions.signUp') }}
          </v-btn>
        </p>
      </div>

      <partner-figures />

      <!-- Profile -->
      <v-row class="about-partner-row mt-16">
        <v-col cols="12" md="6" class="order-md-last">
          <p class="font-weight-bold mb-4">
            {{ $t('common.pages.partner.steps.configuration.title') }}
          </p>
          <div v-html="$t('common.pages.partner.steps.configuration.body')" />
          <client-only>
            <div
              v-if="$auth.loggedIn"
              class="text-right mt-4"
            >
              <v-btn
                variant="tonal"
                color="community"
                to="/home/settings/partner"
              >
                <v-icon start>
                  {{ mdiHuman }}
                </v-icon>
                {{ $t('common.pages.partner.steps.configuration.action') }}
              </v-btn>
            </div>
          </client-only>
        </v-col>
        <v-col cols="12" md="6">
          <v-img src="/svg/partner-configuration.svg" cover />
        </v-col>
      </v-row>

      <!-- Location -->
      <v-row class="about-partner-row">
        <v-col cols="12" md="6">
          <p class="font-weight-bold mb-4">
            {{ $t('common.pages.partner.steps.location.title') }}
          </p>
          <div v-html="$t('common.pages.partner.steps.location.body')" />
          <client-only>
            <div
              v-if="$auth.loggedIn"
              class="text-right mt-4"
            >
              <v-btn
                variant="tonal"
                color="community"
                to="/home/settings/partner"
              >
                <v-icon start>
                  {{ mdiMapMarkerRadius }}
                </v-icon>
                {{ $t('common.pages.partner.steps.location.action') }}
              </v-btn>
            </div>
          </client-only>
        </v-col>
        <v-col cols="12" md="6">
          <v-img src="/svg/partner-location.svg" cover />
        </v-col>
      </v-row>

      <!-- Map Climbers -->
      <v-row class="about-partner-row">
        <v-col cols="12" md="6" class="order-md-last">
          <p class="font-weight-bold mb-4">
            {{ $t('common.pages.partner.steps.climberMap.title') }}
          </p>
          <p class="mb-4" v-html="$t('common.pages.partner.steps.climberMap.body')" />
          <p class="text-right mb-4">
            <v-btn
              variant="tonal"
              color="community"
              to="/maps/climbers"
            >
              <v-icon start>
                {{ mdiMap }}
              </v-icon>
              {{ $t('common.pages.partner.steps.climberMap.action') }}
            </v-btn>
          </p>
        </v-col>
        <v-col cols="12" md="6">
          <v-img src="/svg/partner-climber-map.svg" cover />
        </v-col>
      </v-row>

      <!-- Messenger -->
      <v-row class="about-partner-row">
        <v-col cols="12" md="6">
          <p class="font-weight-bold mb-4">
            {{ $t('common.pages.partner.steps.contact.title') }}
          </p>
          <p class="mb-4" v-html="$t('common.pages.partner.steps.contact.body')" />
          <client-only>
            <div
              v-if="$auth.loggedIn"
              class="text-right mt-4"
            >
              <v-btn
                variant="tonal"
                color="community"
                to="/home/messenger"
              >
                <v-icon start>
                  {{ mdiForum }}
                </v-icon>
                {{ $t('common.pages.partner.steps.contact.action') }}
              </v-btn>
            </div>
          </client-only>
        </v-col>
        <v-col cols="12" md="6">
          <v-img src="/svg/partner-contact.svg" cover />
        </v-col>
      </v-row>

      <other-features no-this-feature="/about/partner-search" />
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { mdiHuman, mdiMapMarkerRadius, mdiMap, mdiForum } from '@mdi/js'
import PartnerFigures from '@/components/partners/PartnerFigures'
import AppFooter from '@/components/layouts/AppFooter'
import OtherFeatures from '~/components/globals/OtherFeatures'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PageHeader, OtherFeatures, PartnerFigures, AppFooter },

  setup () {
    return {
      mdiHuman,
      mdiMapMarkerRadius,
      mdiMap,
      mdiForum
    }
  },

  head () {
    return {
      title: this.$t('meta.about.partnerSearch.title'),
      meta: [
        { name: 'description', content: this.$t('meta.about.partnerSearch.description') },
        { property: 'og:title', content: this.$t('meta.about.partnerSearch.title') },
        { property: 'og:description', content: this.$t('meta.about.partnerSearch.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>

<style lang="scss" scoped>
.about-partner-row {
  margin-bottom: 7em;
}
</style>
