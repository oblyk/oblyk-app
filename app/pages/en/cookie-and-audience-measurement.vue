<template>
  <div>
    <page-header
      title="Cookie & Audience measurement"
      back-to="/oblyk"
    />
    <v-container class="common-page-container">
      <p class="mb-4">
        What cookies are used by Oblyk and how is the audience measured?
      </p>
      <nuxt-link to="/fr/cookie-et-mesure-d-audience">
        Voir la version française
      </nuxt-link>
      <h2 class="mb-3 mt-10 align-center d-flex">
        <v-icon start class="mr-4">
          {{ mdiCookie }}
        </v-icon>
        Cookies
      </h2>

      <p class="mb-4">
        Oblyk uses cookies <u class="font-weight-bold">solely for operational purposes.</u>
      </p>
      <p class="mb-4">
        This means that we do not store or share any data about you that would enable us to draw up an advertising profile, create a digital identity (fingerprint), measure the audience for an advertisement or any other activity that would enable us to track you.
      </p>

      <p class="mb-4">
        The cookies we store are used solely for the following purposes:
      </p>
      <ul class="pl-6">
        <li><strong>Customise the interface :</strong> choice of language, theme, interactive map rendering, etc.</li>
        <li><strong>Your session :</strong> to stay connected so you don't have to log in again each time you visit.</li>
        <li><strong>Your choice about audience measurement:</strong> to remember the option offered at the bottom of this page.</li>
      </ul>
      <p class="mb-4">
        This information is stored on your phone, tablet or computer. Your browser sends Oblyk what the site needs to display your pages, such as your language and your session. The rest, such as the theme, stays on your device.
      </p>

      <h2 class="mb-3 mt-12 align-center d-flex">
        <v-icon start class="mr-4">
          {{ mdiChartBar }}
        </v-icon>
        Audience measurement
      </h2>
      <p class="mb-4">
        Like most sites and applications, Oblyk uses a tool to measure its audience, such as the number of pages viewed, the most popular pages, the number of visitors, etc.
      </p>

      <p class="mb-4">
        It is an essential tool for identifying problems and areas for improvement.
      </p>

      <p class="mb-4">
        We use Matomo, hosted by FELINN, to measure the Oblyk audience.
      </p>
      <ul class="mb-4 pl-6">
        <li><a href="https://matomo.org/" target="_blank">Matomo</a> is an audience measurement tool that respects privacy and has been validated by the CNIL as a <a href="https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience" target="_blank">legitimate measurement tool</a> for collecting data that is only necessary for the proper functioning of a site or application..</li>
        <li><a href="https://www.felinn.org/" target="_blank">FELINN</a> is an association based in Lyon that campaigns for net neutrality and respect for privacy on the Internet.</li>
      </ul>
      <p class="mb-4">
        Matomo is configured in such a way that all data collected (such as IP addresses) is anonymised. This means that we only have a global view of Oblyk usage and cannot trace it back to a specific user. It does not set any cookie on your device.
      </p>

      <p class="mb-4">
        If you have activated the "Do not track me" option on your browser, Matomo does not collect your browsing data.
      </p>

      <p class="mb-4">
        Despite the anonymous and purely functional nature of the navigation data that matomo collects, you can refuse that Matomo collects it by selecting the option below:
      </p>
      <div class="border rounded px-4">
        <matomo-consent />
      </div>

      <template v-if="errorTrackingEnabled">
        <h2 class="mb-3 mt-12">
          <v-icon start>
            {{ mdiBugOutline }}
          </v-icon>
          Error tracking
        </h2>
        <p class="mb-4">
          When a page or a feature of Oblyk runs into a technical error, a report is automatically sent to <a href="https://sentry.io/" target="_blank">Sentry</a>, a service specialised in error tracking. We only use it to find and fix problems. No report is sent as long as there is no error.
        </p>

        <p class="mb-4">
          An error report contains:
        </p>
        <ul class="mb-4 pl-6">
          <li><strong>The error:</strong> its message, the part of the code involved and the version of Oblyk.</li>
          <li><strong>The page:</strong> its address, without its parameters. It may contain the name of a public page, such as a crag or a profile.</li>
          <li><strong>What came before the error:</strong> the last pages opened, the buttons used and the exchanges with our servers, without their content.</li>
          <li><strong>Your browser:</strong> its name, version, language and time zone.</li>
        </ul>
        <p class="mb-4">
          We do not attach your name, your email address, your cookies or the text you type, and we ask Sentry not to store your IP address. These reports are stored in the European Union. Your screen is never recorded, and this tracking does not set any cookie.
        </p>
      </template>
    </v-container>
    <app-footer />
  </div>
</template>

<script>
import { mdiCookie, mdiChartBar, mdiBugOutline } from '@mdi/js'
import PageHeader from '~/components/layouts/PageHeader'
import AppFooter from '~/components/layouts/AppFooter'
import MatomoConsent from '~/components/matomo/MatomoConsent'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { PageHeader, MatomoConsent, AppFooter },

  setup () {
    return {
      mdiCookie,
      mdiChartBar,
      mdiBugOutline,
      // Error tracking is only described when it is enabled
      errorTrackingEnabled: Boolean(AppEnv.sentryDsn)
    }
  },

  head () {
    return {
      title: 'Cookie & Audience measurement',
      meta: [
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: 'What cookies are used by Oblyk and how is the audience measured?' },
        { property: 'og:title', content: 'Cookie & Audience measurement' },
        { property: 'og:description', content: 'What cookies are used by Oblyk and how is the audience measured?' },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
