<template>
  <div>
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('actions.edit') }} {{ crag.name }}
          </h2>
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
import CragForm from '~/components/crags/forms/CragForm'
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { CragForm },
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
