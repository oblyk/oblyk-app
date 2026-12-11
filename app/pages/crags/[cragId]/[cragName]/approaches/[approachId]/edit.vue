<template>
  <v-container v-if="approach">
    <v-row class="justify-center">
      <v-col class="approach-form-width">
        <h2 class="mb-4">
          {{ $t('actions.edit') }}
        </h2>
        <client-only>
          <approach-from
            :crag="approach.crag"
            :approach="approach"
            submit-methode="put"
          />
        </client-only>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ApproachConcern, useApproachConcern } from '~/concerns/ApproachConcern'
const ApproachFrom = defineAsyncComponent(() => import('~/components/approaches/forms/ApproachForm'))

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { ApproachFrom },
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
