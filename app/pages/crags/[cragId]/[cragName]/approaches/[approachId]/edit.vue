<template>
  <div>
    <page-header :title="$t('meta.crags.crag.approaches.approach.edit.title')" />
    <v-container v-if="approach">
      <v-row class="justify-center">
        <v-col class="approach-form-width">
          <client-only>
            <approach-from
              :crag="approach.crag"
              :approach="approach"
              submit-methode="put"
              :back-btn="false"
            />
          </client-only>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { ApproachConcern, useApproachConcern } from '~/concerns/ApproachConcern'
import PageHeader from '~/components/layouts/PageHeader'
const ApproachFrom = defineAsyncComponent(() => import('~/components/approaches/forms/ApproachForm'))

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, ApproachFrom },
  mixins: [ApproachConcern],

  setup () {
    return useApproachConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.approaches.approach.edit.title')
    }
  }
}
</script>

<style lang="scss" scoped>
.approach-form-width {
  max-width: 1100px;
}
</style>
