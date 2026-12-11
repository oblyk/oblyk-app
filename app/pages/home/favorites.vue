<template>
  <div>
    <page-header
      :title="$t('components.layout.appDrawer.user.favorites')"
      back-to="/home"
      :links="headerLinks"
    />

    <spinner v-if="!currentUser" />
    <div v-else>
      <v-container>
        <nuxt-page />
      </v-container>
    </div>
  </div>
</template>

<script>
import { mdiTerrain, mdiOfficeBuildingMarker } from '@mdi/js'
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import Spinner from '~/components/layouts/Spiner'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ middleware: ['auth'] })

export default {
  components: {
    PageHeader,
    Spinner
  },
  mixins: [CurrentUserConcern],

  data () {
    return {
      headerLinks: [
        {
          to: '/home/favorites/crags',
          title: this.$t('components.user.tabs.crags'),
          icon: mdiTerrain
        },
        {
          to: '/home/favorites/gyms',
          title: this.$t('components.user.tabs.gyms'),
          icon: mdiOfficeBuildingMarker
        }
      ]
    }
  },

  head () {
    return {
      title: this.$t('meta.home.favorites.title')
    }
  }
}
</script>
