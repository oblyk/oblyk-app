<template>
  <div>
    <page-header :title="$t('components.crag.addThisCragInArea')" />
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <add-area-on-crag-form :crag="crag" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'
import PageHeader from '~/components/layouts/PageHeader'
import AddAreaOnCragForm from '~/components/areas/forms/AddAreaOnCragForm'

definePageMeta({ inBackStack: false, orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AddAreaOnCragForm },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.addOnArea.title', { name: this.crag?.name })
    }
  }
}
</script>
