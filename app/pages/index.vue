<template>
  <home />
</template>

<script>
import Home from '~/components/homes/Home'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  components: {
    Home
  },

  head () {
    return {
      title: this.$t('metaTitle'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('metaDescription') },
        { hid: 'og:title', property: 'og:title', content: this.$t('metaTitle') },
        { hid: 'og:description', property: 'og:description', content: this.$t('metaDescription') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  beforeCreate () {
    if (this.$auth.loggedIn) {
      // Les computed (dont mapStores) n'existent pas encore dans beforeCreate : store lu directement
      const environment = useOblykEnvironmentStore().getOblykEnvironment
      if (environment === 'outdoor') {
        this.$router.replace('/outdoor')
      } else if (environment === 'indoor') {
        this.$router.replace('/indoor')
      } else if (environment === 'community') {
        this.$router.replace('/community')
      } else {
        this.$router.replace('/home')
      }
    }
  },

  mounted () {
    this.oblykEnvironmentStore.clearHubs()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Oblyk - Escalade, Carnet de croix & Carte des grimpeur·euse·s',
        metaDescription: "Oblyk est un site communautaire d'escalade outdoor et indoor, on peut : voir les informations des falaises, noter ses croix, trouver un partenaire d'escalade, etc."
      },
      en: {
        metaTitle: 'Oblyk - Climbing community, Log book & Partner search',
        metaDescription: 'Oblyk is an outdoor and indoor climbing community site, you can: see crag information, keep a logbook, find a climbing partner, etc.'
      }
    }
  }
}
</script>
