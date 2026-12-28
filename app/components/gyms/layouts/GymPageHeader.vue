<template>
  <page-header
    :title="gym.name"
    :links="headerLinks"
    :fluid-container="fluid"
    :refresh-key="unreadPublicationCount"
  >
    <template #title>
      <h1 class="text-headline-small font-weight-black text-no-wrap">
        <subscribe-btn
          :subscribe-id="gym.id"
          subscribe-type="Gym"
          :large="false"
          small
          :size="28"
          :icon-size="20"
          :incrementable="true"
          class="vertical-align-sub"
        />
        {{ gym.name }}
      </h1>
    </template>
  </page-header>
</template>
<script>
import { mdiShield, mdiSourceBranch, mdiTrophy, mdiInformationOutline } from '@mdi/js'
import { oblykArdoise } from '~/assets/oblyk-icons'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import PageHeader from '~/components/layouts/PageHeader'
import SubscribeBtn from '~/components/forms/SubscribeBtn'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'GymPageHeader',
  components: { SubscribeBtn, PageHeader },
  mixins: [GymRolesHelpers],
  props: {
    gym: {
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
    headerLinks () {
      const links = [
        {
          to: this.gym.app_path,
          title: null,
          icon: mdiInformationOutline
        },
        {
          to: `${this.gym.app_path}/publications`,
          title: null,
          badge: this.unreadPublicationCount,
          icon: oblykArdoise
        }
      ]

      if (this.gym.public_guide_book) {
        links.push({
          to: this.gym.app_paths.public_space,
          title: this.$t('components.gym.tabs.guideBook'),
          exactPath: false,
          icon: mdiSourceBranch
        })
      }

      if (this.$auth.loggedIn && this.currentUserIsGymAdmin()) {
        links.push({
          to: this.gym.app_paths.admin,
          title: this.$t('components.gym.tabs.admin'),
          icon: mdiShield
        })
      }

      if (this.$auth.loggedIn && this.gym.display_ranking) {
        links.push({
          to: `${this.gym.app_path}/ranking`,
          title: this.$t('components.gymRanking.rank'),
          icon: mdiTrophy
        })
      }

      links.push({
        to: `${this.gym.app_path}/followers`,
        title: this.$t('common.followerCount', { count: this.gym.follow_count }, this.gym.follow_count)
      })
      return links
    },

    fluid () {
      return this.$route.path.search(`${this.gym.app_path}/spaces`) === 0 || this.$route.path.search(`${this.gym.app_path}/admins`) === 0 || this.$route.path.search(`${this.gym.app_path}/spray-walls`) === 0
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
        .get('/publication_views/unread_count', { publishable_type: 'Gym', publishable_id: this.gym.id })
        .then((resp) => {
          this.unreadPublicationCount = resp.data
        })
    }
  }
}

</script>
