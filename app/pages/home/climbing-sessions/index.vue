<template>
  <div>
    <page-header
      :title="$t('components.layout.appDrawer.user.ascents.session')"
      back-to="/home"
    />

    <v-container fluid>
      <v-row class="mt-4">
        <v-col cols="12" lg="9" offset-lg="1">
          <climbing-session
            v-if="paramsAreRetrieved"
            :filters="filters"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import ClimbingSession from '~/components/climbingSessions/ClimbingSession'
import PageHeader from '~/components/layouts/PageHeader'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, ClimbingSession },

  data () {
    return {
      paramsAreRetrieved: false,
      filters: {}
    }
  },

  head () {
    return {
      title: this.$t('meta.home.climbingSessions.title'),
      meta: [
        { name: 'robots', content: 'noindex' },
        { name: 'description', content: this.$t('meta.home.climbingSessions.description') },
        { property: 'og:title', content: this.$t('meta.home.climbingSessions.title') },
        { property: 'og:description', content: this.$t('meta.home.climbingSessions.description') },
        { property: 'og:image', content: `${AppEnv.appUrl}/images/oblyk-og-image.jpg` }
      ]
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('only-indoor') === 'true') { this.filters.only_gym = 'true' }
    if (urlParams.get('only-outdoor') === 'true') { this.filters.only_crag = 'true' }
    this.paramsAreRetrieved = true
  }
}
</script>
