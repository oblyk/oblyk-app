<template>
  <div>
    <page-header
      :title="area?.name || '...'"
      :back-to="`${area?.app_path}/crags`"
    />
    <v-container v-if="area">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h1 class="mb-4">
            {{ $t('components.area.addCragInArea') }}
          </h1>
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

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, AddCragInAreaForm },
  mixins: [AreaConcern],

  setup () {
    return useAreaConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter un site à {name}'
      },
      en: {
        metaTitle: 'Add crag in {name}'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.area?.name })
    }
  }
}
</script>
