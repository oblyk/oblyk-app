<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: cragSector?.name || '…' })"
      :back-to="cragSector?.app_path"
    />
    <v-container v-if="!cragSectorPending">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <crag-sector-form
            :crag="cragSector.crag"
            :crag-sector="cragSector"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import CragSectorForm from '~/components/cragSectors/forms/CragSectorForm'
import { CragSectorConcern, useCragSectorConcern } from '~/concerns/CragSectorConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CragSectorForm },
  mixins: [CragSectorConcern],

  setup () {
    return useCragSectorConcern()
  },

  head () {
    return {
      title: this.$t('actions.editName', { name: this.cragSector?.name })
    }
  }
}
</script>
