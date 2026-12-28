<template>
  <div>
    <page-header :title="$t('actions.addApproach')" />
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="approach-form-width">
          <client-only>
            <approach-from
              :crag="crag"
              submit-methode="post"
              :back-btn="false"
            />
          </client-only>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '@/concerns/CragConcern'
import PageHeader from '~/components/layouts/PageHeader'
const ApproachFrom = defineAsyncComponent(() => import('@/components/approaches/forms/ApproachForm'))

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, ApproachFrom },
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
