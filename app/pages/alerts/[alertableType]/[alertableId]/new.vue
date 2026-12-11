<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.addAlert') }}
        </h2>
        <alert-form
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import AlertForm from '~/components/alerts/forms/AlertForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AlertForm },

  head () {
    return {
      title: this.$t('meta.alerts.alertable.new.title')
    }
  }
}
</script>
