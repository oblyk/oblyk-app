<template>
  <div>
    <page-header
      :title="$t('components.contest.title')"
      back-to="/indoor"
    />
    <v-container>
      <v-btn
        variant="text"
        rounded
        :color="tab === 0 ? 'deep-purple-accent-2' : ''"
        :class="tab === 0 ? 'v-btn--active' : ''"
        @click="tab = 0"
      >
        {{ $t('components.contest.currentAndUpcoming') }}
      </v-btn>
      <v-btn
        variant="text"
        rounded
        :color="tab === 1 ? 'deep-purple-accent-2' : ''"
        :class="tab === 1 ? 'v-btn--active' : ''"
        @click="tab = 1"
      >
        {{ $t('components.contest.past') }}
      </v-btn>
      <v-tabs-window
        v-model="tab"
        class="rounded mt-2"
      >
        <v-tabs-window-item>
          <contest-public-list projection="upcoming" />
        </v-tabs-window-item>
        <v-tabs-window-item>
          <contest-public-list projection="past" />
        </v-tabs-window-item>
      </v-tabs-window>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import ContestPublicList from '~/components/contests/ContestPublicList'
import { AppEnv } from '~/services/app-env/AppEnv'

export default {
  components: { ContestPublicList, PageHeader },
  data () {
    return {
      tab: 0
    }
  },

  head () {
    return {
      title: this.$t('meta.contests.title'),
      meta: [
        { hid: 'description', name: 'description', content: this.$t('meta.contests.description') },
        { hid: 'og:title', property: 'og:title', content: this.$t('meta.contests.title') },
        { hid: 'og:description', property: 'og:description', content: this.$t('meta.contests.description') },
        { hid: 'og:image', property: 'og:image', content: `${AppEnv.appUrl}/img/images/oblyk-og-image.jpg` }
      ]
    }
  }
}
</script>
