<template>
  <v-container v-if="crag">
    <v-row class="justify-center">
      <v-col class="approach-form-width">
        <h2 class="mb-4">
          {{ $t('actions.addApproach') }}
        </h2>
        <client-only>
          <approach-from
            :crag="crag"
            submit-methode="post"
          />
        </client-only>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { CragConcern, useCragConcern } from '@/concerns/CragConcern'
const ApproachFrom = defineAsyncComponent(() => import('@/components/approaches/forms/ApproachForm'))

definePageMeta({ orphanRoute: true })

export default {
  components: { ApproachFrom },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.approaches.new.title')
    }
  }
}
</script>

<style lang="scss" scoped>
.approach-form-width {
  max-width: 1100px;
}
</style>
