<template>
  <div>
    <skeleton-loader-page-head v-if="gymPending" />
    <div v-else>
      <gym-page-header :gym="gym" />
      <nuxt-page :gym="gym" />
    </div>
  </div>
</template>

<script>
import { GymConcern, useGymConcern } from '@/concerns/GymConcern'
import SkeletonLoaderPageHead from '~/components/layouts/SkeletonLoaderPageHead'
import GymPageHeader from '~/components/gyms/layouts/GymPageHeader'

export default {
  components: { GymPageHeader, SkeletonLoaderPageHead },
  mixins: [GymConcern],

  setup () {
    return useGymConcern()
  }
}
</script>
