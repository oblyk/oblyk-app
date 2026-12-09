<template>
  <div>
    <user-head :user="user" />
    <v-row class="mt-0">
      <v-col
        cols="12"
        class="d-flex flex-column"
        :md="user.partner_search ? 6 : undefined"
      >
        <!-- User bio -->
        <user-bio :user="user" />

        <!-- User contribution -->
        <div class="mt-4">
          <v-skeleton-loader v-if="loadingContribution" type="article" />
          <user-contribution
            v-else
            :user="user"
            :contribution="contribution"
          />
        </div>
      </v-col>

      <!-- User partner search -->
      <v-col
        v-if="user.partner_search"
        cols="12"
        md="6"
        class="pt-0 pb-0"
      >
        <climber-localities :user="user" />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import UserBio from '~/components/users/UserBio'
import UserContribution from '~/components/users/UserContribution'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ClimberLocalities from '~/components/users/ClimberLocalities'
import UserHead from '~/components/users/layouts/UserHead'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

definePageMeta({ scrollToTop: true })

export default {
  name: 'UserProfileView',
  components: {
    UserHead,
    ClimberLocalities,
    UserContribution,
    UserBio
  },
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      loadingContribution: true,
      contribution: null
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.user.app_path, page: this.$route.path })
  },

  mounted () {
    this.getContribution()
  },

  methods: {
    getContribution () {
      this.loadingContribution = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/users/${this.user.uuid}/contribution`)
        .then((resp) => {
          this.contribution = resp.data
        }).finally(() => {
          this.loadingContribution = false
        })
    }
  }
}
</script>
