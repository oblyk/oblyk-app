<template>
  <div>
    <page-header
      :title="$t('components.user.tabs.community')"
      back-to="/home"
      :links="headerLinks"
    />

    <spinner v-if="!currentUser" />
    <div v-else>
      <v-container>
        <nuxt-page :user="currentUser" />
      </v-container>
    </div>
  </div>
</template>
<script>
import { mdiAccountMultiple, mdiAccountHeart } from '@mdi/js'
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import Spinner from '~/components/layouts/Spiner'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, Spinner },
  mixins: [CurrentUserConcern],

  data () {
    return {
      headerLinks: [
        {
          to: '/home/community/followers',
          title: this.$t('components.user.tabs.followers'),
          icon: mdiAccountMultiple
        },
        {
          to: '/home/community/subscribes',
          title: this.$t('components.user.tabs.subscribes'),
          icon: mdiAccountHeart
        }
      ]
    }
  },

  head () {
    return {
      title: this.$t('meta.home.community.title')
    }
  }
}
</script>
