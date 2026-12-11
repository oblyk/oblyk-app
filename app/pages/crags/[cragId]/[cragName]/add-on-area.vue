<template>
  <div>
    <v-container v-if="crag">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.crag.addThisCragInArea') }}
          </h2>
          <add-area-on-crag-form :crag="crag" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { CragConcern, useCragConcern } from '~/concerns/CragConcern'
import AddAreaOnCragForm from '~/components/areas/forms/AddAreaOnCragForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AddAreaOnCragForm },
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
