<template>
  <div>
    <page-header
      :title="$t('components.area.addCragInArea')"
      :back-to="area ? `${area.app_path}/crags` : null"
    />
    <v-container v-if="area">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <add-crag-in-area-form :area="area" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { AreaConcern, useAreaConcern } from '~/concerns/AreaConcern'
import AddCragInAreaForm from '~/components/areas/forms/AddCragInAreaForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ inBackStack: false, orphanRoute: true })

export default {
  components: { PageHeader, AddCragInAreaForm },
  mixins: [AreaConcern],

  setup () {
    return useAreaConcern()
  },

  head () {
    return {
      title: this.$t('meta.areas.area.addCrag.title', { name: this.area?.name })
    }
  }
}
</script>
