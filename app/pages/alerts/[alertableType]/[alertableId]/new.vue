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

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Créer une alerte'
      },
      en: {
        metaTitle: 'Create alert'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>
