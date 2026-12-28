<template>
  <div>
    <page-header :title="$t('actions.editName', { name: crag?.name || '…' })" />
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <crag-form
            submit-methode="put"
            :crag="crag"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import CragForm from '~/components/crags/forms/CragForm'
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CragForm },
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
