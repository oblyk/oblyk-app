<template>
  <div>
    <page-header
      :title="$t('components.organization.addNew')"
      back-to="/api-and-developers"
    />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <v-alert
            type="info"
            variant="tonal"
          >
            L'inscription des organisations est fermée pour l'instant.
          </v-alert>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader },

  head () {
    return {
      title: this.$t('meta.organizations.new.title')
    }
  }
}
</script>
