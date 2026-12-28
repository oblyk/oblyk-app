<template>
  <div>
    <page-header
      title="Cookie & Mesure de l'audience"
      back-to="/oblyk"
    />
    <v-container class="common-page-container">
      <p class="mb-4">
        Quels sont les cookies utilisés par Oblyk et comment mesure-t-on l'audience ?
      </p>
      <nuxt-link to="/en/cookie-and-audience-measurement">
        See english version
      </nuxt-link>
      <h2 class="mb-3 mt-10 align-center d-flex">
        <v-icon start class="mr-4">
          {{ mdiCookie }}
        </v-icon>
        Les cookies
      </h2>

      <p class="mb-4">
        Oblyk utilise des <u class="font-weight-bold">cookies uniquement à des fins de fonctionnement.</u>
      </p>
      <p class="mb-4">
        Cela signifie que nous ne stockons ni ne partageons aucune donnée vous concernant permettant de dresser un profil publicitaire, de créer une identité numérique (fingerprint), de mesurer la pérformance d'une publicité ou toute autre activité qui permettrait de vous traquer.
      </p>

      <p class="mb-4">
        Les cookies que nous stockons servent uniquement aux usages suivants :
      </p>
      <ul class="mb-4 pl-6">
        <li><strong>Personnaliser l'interface :</strong> choix de la langue, du thème, rendu de la carte interactive, etc.</li>
        <li><strong>Votre session :</strong> pour rester connecté et éviter que vous ne deviez vous re-connecter à chaque visite.</li>
        <li><strong>Votre choix sur la mesure d'audience :</strong> pour retenir l'option proposée en bas de cette page.</li>
      </ul>
      <p class="mb-4">
        Ces informations sont stockées sur votre téléphone, tablette ou ordinateur. Votre navigateur transmet à Oblyk celles dont le site a besoin pour afficher vos pages, comme votre langue et votre session. Les autres, comme le thème, restent sur votre appareil.
      </p>

      <h2 class="mb-3 mt-12 align-center d-flex">
        <v-icon start class="mr-4">
          {{ mdiChartBar }}
        </v-icon>
        Mesure d'audience
      </h2>
      <p class="mb-4">
        Comme la plupart des sites et applications, Oblyk utilise un outil pour mesurer son audience, comme le nombre de pages vues, les pages les plus populaires, le nombre de visiteur, etc.
      </p>

      <p class="mb-4">
        C'est un outil indispensable pour connaître les dysfonctionnements et les axes d'amélioration.
      </p>

      <p class="mb-4">
        Nous utilisons Matomo, hébergé par la FELINN, pour mesurer l'audience d'Oblyk.
      </p>
      <ul class="mb-4 pl-6">
        <li><a href="https://fr.matomo.org/" target="_blank">Matomo</a> est un outil de mesure d'audience respectueux de la vie privée, validé par la CNIL comme étant <a href="https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies-solutions-pour-les-outils-de-mesure-daudience" target="_blank">un outil de mesure légitime</a> dans la collecte des données uniquement nécessaire au bon fonctionnement d'un site ou d'une application.</li>
        <li><a href="https://www.felinn.org/" target="_blank">La FELINN</a> est une association lyonnaise qui milite pour la neutralité du net et le respect de la vie privée sur internet.</li>
      </ul>
      <p class="mb-4">
        Matomo est configuré de telle sorte que toutes les données collectées (comme les adresses IP) sont anonymisées. Ainsi, nous n'avons qu'une vue globale de l'utilisation d'Oblyk et nous ne pouvons pas remonter à un usager en particulier. Il ne dépose aucun cookie sur votre appareil.
      </p>

      <p class="mb-4">
        Si vous avez activé l'option "Ne pas me suivre" sur votre navigateur, Matomo ne collecte pas vos données de navigation.
      </p>

      <p class="mb-4">
        Malgré le caractère anonyme et purement fonctionnel des données de navigation que collecte matomo, vous pouvez refuser que Matomo les collectes en sélectionnant l'option ci-dessous :
      </p>
      <div class="border rounded px-4">
        <matomo-consent />
      </div>

      <template v-if="errorTrackingEnabled">
        <h2 class="mb-3 mt-12">
          <v-icon start>
            {{ mdiBugOutline }}
          </v-icon>
          Suivi des erreurs
        </h2>
        <p class="mb-4">
          Quand une page ou une fonctionnalité d'Oblyk rencontre une erreur technique, un rapport est envoyé automatiquement à <a href="https://sentry.io/" target="_blank">Sentry</a>, un service spécialisé dans le suivi des erreurs. Il nous sert uniquement à repérer et corriger les dysfonctionnements. Aucun rapport n'est envoyé tant qu'il n'y a pas d'erreur.
        </p>

        <p class="mb-4">
          Un rapport d'erreur contient :
        </p>
        <ul class="mb-4 pl-6">
          <li><strong>L'erreur :</strong> son message, l'endroit du code concerné et la version d'Oblyk.</li>
          <li><strong>La page :</strong> son adresse, sans ses paramètres. Elle peut contenir le nom d'une fiche publique, par exemple celui d'une falaise ou d'un profil.</li>
          <li><strong>Ce qui a précédé l'erreur :</strong> les dernières pages ouvertes, les boutons utilisés et les échanges avec nos serveurs, sans leur contenu.</li>
          <li><strong>Votre navigateur :</strong> son nom, sa version, sa langue et son fuseau horaire.</li>
        </ul>
        <p class="mb-4">
          Nous n'y joignons ni votre nom, ni votre adresse e-mail, ni vos cookies, ni le texte que vous saisissez, et nous demandons à Sentry de ne pas enregistrer votre adresse IP. Ces rapports sont stockés dans l'Union européenne. Votre écran n'est jamais filmé, et ce suivi ne dépose aucun cookie.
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
      title: "Cookie & Mesure de l'audience",
      meta: [
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: "Quels sont les cookies utilisés par Oblyk et comment mesure-t-on l'audience d'Oblyk ?" },
        { property: 'og:title', content: "Cookie & Mesure de l'audience" },
        { property: 'og:description', content: "Quels sont les cookies utilisés par Oblyk et comment mesure-t-on l'audience d'Oblyk ?" },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
