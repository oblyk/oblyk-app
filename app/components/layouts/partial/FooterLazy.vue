<template>
  <v-container class="footer-container">
    <v-row>
      <!-- It's time to go back up -->
      <v-col
        cols="12"
        md="4"
        class="back-to-the-to-col order-3 order-md-0"
        :title="$t('components.layout.footer.clickToTop')"
        @click="backToTheTop()"
      >
        <p class="font-weight-bold mb-4">
          {{ $t('components.layout.footer.itIsTimeToGoBackUp') }}
        </p>
        <div>
          <v-img
            width="130px"
            height="206px"
            src="/svg/footer-climber.svg"
            cover
          />
        </div>
      </v-col>

      <!-- About oblyk -->
      <v-col
        cols="12"
        md="4"
        class="order-0 order-md-1"
      >
        <p class="font-weight-bold mb-4">
          {{ $t('components.layout.footer.moreAboutOblyk') }}
        </p>
        <nuxt-link class="d-block" to="/articles">
          {{ $t('components.layout.footer.news') }}
        </nuxt-link>
        <nuxt-link class="d-block" to="/contact" rel="nofollow">
          {{ $t('components.layout.footer.contact') }}
        </nuxt-link>
        <nuxt-link class="d-block" to="/about/partner-search">
          {{ $t('components.layout.footer.partnerSearch') }}
        </nuxt-link>
        <nuxt-link class="d-block" to="/guide-books/features">
          {{ $t('components.layout.footer.guidesAndFeatures') }}
        </nuxt-link>
        <nuxt-link class="d-block" to="/about">
          {{ $t('components.layout.footer.about') }}
        </nuxt-link>
        <a
          class="d-block"
          href="https://oblyk.github.io/app-user-doc"
          target="_blank"
          rel="nofollow"
        >
          {{ $t('components.layout.footer.helps') }}
          <v-icon
            class="mb-1"
            size="small"
            end
          >
            {{ mdiOpenInNew }}
          </v-icon>
        </a>
        <nuxt-link
          v-if="false"
          class="d-block"
          to="/api-and-developers"
        >
          {{ $t('components.layout.footer.apiAndDevelopers') }}
        </nuxt-link>
        <nuxt-link
          v-if="showReportAProblemPath"
          class="d-block"
          :to="`/report-problem?redirect_to=${$route.fullPath}`"
          rel="nofollow"
        >
          <v-icon size="small" start>
            {{ mdiFlag }}
          </v-icon>
          {{ $t('components.layout.footer.reportProblem') }}
        </nuxt-link>
        <nuxt-link
          class="d-block"
          :to="`/errors/debug`"
          rel="nofollow"
        >
          <v-icon size="small" start>
            {{ mdiBug }}
          </v-icon>
          {{ $t('components.layout.footer.debug') }}
        </nuxt-link>
      </v-col>

      <!-- Follow us -->
      <v-col
        cols="12"
        md="4"
        class="order-1 order-md-3"
      >
        <p class="font-weight-bold mb-3">
          {{ $t('components.layout.footer.ourApp') }}
        </p>
        <div class="mb-4 pl-3">
          <a class="pt-4 pb-3 px-0" href="https://play.google.com/store/apps/details?id=org.oblyk.twa">
            <img
              class="vertical-align-middle mb-1"
              height="50"
              :src="$vuetify.theme.current.dark ? '/svg/google-store-white.svg' : '/svg/google-store-black.svg'"
              alt="logo Google Play Store"
            >
          </a>
          <a class="pt-4 pb-3 px-0" href="https://apps.apple.com/fr/app/oblyk/id6569245391">
            <img
              class="vertical-align-middle mb-1"
              height="50"
              :src="$vuetify.theme.current.dark ? '/svg/apple-store-white.svg' : '/svg/apple-store-black.svg'"
              alt="logo Apple App Store"
            >
          </a>
        </div>
        <p class="font-weight-bold mb-4">
          {{ $t('components.layout.footer.followUs') }}
        </p>
        <a class="d-block" href="https://www.instagram.com/oblyk.climbing/">
          <v-icon size="small" start>
            {{ mdiInstagram }}
          </v-icon>
          {{ $t('components.layout.footer.instagram') }}
        </a>
        <a class="d-block" href="https://www.facebook.com/pageoblyk/">
          <v-icon size="small" start>
            {{ mdiFacebook }}
          </v-icon>
          {{ $t('components.layout.footer.facebook') }}
        </a>
        <a class="d-block" href="https://github.com/oblyk">
          <v-icon size="small" start>
            {{ mdiGithub }}
          </v-icon>
          {{ $t('components.layout.footer.github') }}
        </a>
        <nuxt-link class="d-block" to="/newsletters/subscribe">
          <v-icon size="small" start>
            {{ mdiEmail }}
          </v-icon>
          {{ $t('components.layout.footer.newsletter') }}
        </nuxt-link>
        <p class="font-weight-bold mt-6 mb-4">
          {{ $t('components.layout.footer.data') }}
        </p>
        <nuxt-link
          class="d-block"
          :to="`/escalade-en/france`"
        >
          <v-icon size="small" start>
            {{ mdiDatabase }}
          </v-icon>
          {{ $t('components.layout.footer.climbInFrance') }}
        </nuxt-link>
      </v-col>
    </v-row>
    <v-divider class="mt-2 mb-2" />
    <div class="font-weight-light d-flex">
      <div class="text-no-wrap">
        <nuxt-link to="/">
          <v-icon size="small" start>
            {{ mdiCopyright }}
          </v-icon>
          2022 — Oblyk
        </nuxt-link>
      </div>
      <div class="ml-auto">
        <nuxt-link to="/fr/cookie-et-mesure-d-audience" rel="nofollow">
          Cookies
        </nuxt-link>
      </div>
      <div>
        <nuxt-link to="/fr/conditions-d-utilisation" rel="nofollow">
          {{ $t('components.layout.footer.termsOfUse') }}
        </nuxt-link>
      </div>
    </div>
  </v-container>
</template>

<script>
import {
  mdiCopyright,
  mdiFlag,
  mdiFacebook,
  mdiGithub,
  mdiEmail,
  mdiDatabase,
  mdiOpenInNew,
  mdiInstagram,
  mdiCookie,
  mdiBug
} from '@mdi/js'

export default {
  name: 'FooterLazy',

  setup () {
    return {
      mdiCopyright,
      mdiFlag,
      mdiFacebook,
      mdiGithub,
      mdiEmail,
      mdiDatabase,
      mdiOpenInNew,
      mdiInstagram,
      mdiCookie,
      mdiBug
    }
  },

  computed: {
    showReportAProblemPath () {
      return !this.$route.fullPath.includes('/report-problem')
    }
  },

  methods: {
    backToTheTop () {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    }
  }
}
</script>

<style lang="scss">
.v-theme--dark .footer-container {
  a {
    color: white;
  }
  .v-icon {
    color: white;
  }
}
.v-theme--light .footer-container {
  a {
    color: black;
  }
  .v-icon {
    color: black;
  }
}
.footer-container {
  padding-top: 2em;
  max-width: 1200px;
  a {
    text-decoration: none;
    border-radius: 6px;
    padding: 12px 12px;
    color: inherit;
    &:hover {
      background-color: rgba(130, 130, 130, 0.15);
    }
  }
  .back-to-the-to-col {
    cursor: pointer;
    border-radius: 6px;
    &:hover {
      background-color: rgba(130, 130, 130, 0.15);
    }
  }
}
</style>
