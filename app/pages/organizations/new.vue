<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('components.organization.addNew') }}
        </h2>
        <v-alert
          type="info"
          variant="tonal"
        >
          L'inscription des organisations est fermée pour l'instant.
        </v-alert>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  head () {
    return {
      title: this.$t('meta.organizations.new.title')
    }
  }
}
</script>
