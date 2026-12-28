<template>
  <div>
    <page-header :title="$t('components.cragSector.newSector')" />
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <crag-sector-form
            :crag="crag"
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import CragSectorForm from '@/components/cragSectors/forms/CragSectorForm'
import { CragConcern, useCragConcern } from '@/concerns/CragConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CragSectorForm },
  mixins: [CragConcern],

  setup () {
    return useCragConcern()
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.sectors.new.title')
    }
  }
}
</script>
