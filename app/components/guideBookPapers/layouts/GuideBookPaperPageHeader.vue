<template>
  <page-header
    :title="guideBookPaper.name"
    :back-to="backTo || '/outdoor'"
    :links="headerLinks"
    :refresh-key="unreadPublicationCount"
  />
</template>
<script>
import { mdiInformation } from '@mdi/js'
import { oblykOutdoorPanel } from '~/assets/oblyk-icons'
import PageHeader from '~/components/layouts/PageHeader'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  name: 'GuideBookPaperPageHeader',
  components: { PageHeader },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      unreadPublicationCount: 0
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore),

    headerLinks () {
      return [
        {
          to: this.guideBookPaper.app_path,
          title: null,
          icon: mdiInformation
        },
        {
          to: `${this.guideBookPaper.app_path}/publications`,
          title: null,
          badge: this.unreadPublicationCount,
          icon: oblykOutdoorPanel
        },
        {
          to: `${this.guideBookPaper.app_path}/points-of-sale`,
          title: this.$t('components.guideBookPaper.tabs.pointsOfSale'),
          badge: this.guideBookPaper.place_of_sales_count > 0 ? this.guideBookPaper.place_of_sales_count : null
        },
        {
          to: `${this.guideBookPaper.app_path}/photos`,
          title: this.$t('components.guideBookPaper.tabs.photos'),
          badge: this.guideBookPaper.photos_count > 0 ? this.guideBookPaper.photos_count : null
        },
        {
          to: `${this.guideBookPaper.app_path}/links`,
          title: this.$t('components.guideBookPaper.tabs.links'),
          badge: this.guideBookPaper.links_count > 0 ? this.guideBookPaper.links_count : null
        },
        {
          to: `${this.guideBookPaper.app_path}/map`,
          title: this.$t('components.guideBookPaper.tabs.map')
        },
        {
          to: `${this.guideBookPaper.app_path}/alternatives`,
          title: this.$t('components.guideBookPaper.tabs.alternatives')
        }
      ]
    },

    backTo () {
      return this.oblykEnvironmentStore.getPreviousHubs(this.$route.path, this.guideBookPaper.app_path)
    }
  },

  mounted () {
    // Runs now, or as soon as the browser restores the session of a page rendered signed out
    this.$watch('$auth.loggedIn', (loggedIn) => {
      if (loggedIn) { this.getUnreadPublication() }
    }, { immediate: true })
  },

  methods: {
    getUnreadPublication () {
      new OblykApi(this.$axios, this.$auth)
        .get('/publication_views/unread_count', { publishable_type: 'GuideBookPaper', publishable_id: this.guideBookPaper.id })
        .then((resp) => {
          this.unreadPublicationCount = resp.data
        })
    }
  }
}

</script>
