<template>
  <div
    v-if="crag"
    class="app-height"
  >
    <client-only>
      <crag-map-edit-form :crag="crag" />
    </client-only>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'
const CragMapEditForm = defineAsyncComponent(() => import('~/components/crags/forms/CragMapEditForm'))

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragMapEditForm },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.crag?.name })
    }
  }
}
</script>
