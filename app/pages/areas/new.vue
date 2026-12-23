<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('components.area.new') }}
        </h2>
        <area-form
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AreaForm from '@/components/areas/forms/AreaForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AreaForm },

  head () {
    return {
      title: this.$t('meta.areas.new.title')
    }
  }
}
</script>
