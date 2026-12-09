<template>
  <div>
    <skeleton-loader-page-head v-if="userPending" />
    <div v-else>
      <user-page-header :user="user" />
      <v-container class="dashboard-container">
        <nuxt-page :page-key="$route.params.userUuid" :user="user" />
      </v-container>
      <app-footer />
    </div>
  </div>
</template>

<script>
import { UserConcern, useUserConcern } from '~/concerns/UserConcern'
import AppFooter from '~/components/layouts/AppFooter'
import SkeletonLoaderPageHead from '~/components/layouts/SkeletonLoaderPageHead'
import UserPageHeader from '~/components/users/layouts/UserPageHeader'

export default {
  components: { UserPageHeader, SkeletonLoaderPageHead, AppFooter },
  mixins: [UserConcern],

  setup () {
    return useUserConcern()
  }
}
</script>
