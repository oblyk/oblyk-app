<template>
  <div>
    <spinner v-if="!alert" />
    <v-container v-if="alert">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.alert.editAlert') }}
          </h2>
          <alert-form
            :alert="alert"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { AlertConcern } from '~/concerns/AlertConcern'
import Spinner from '~/components/layouts/Spiner'
import AlertForm from '~/components/alerts/forms/AlertForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { AlertForm, Spinner },
  mixins: [AlertConcern],

  i18n: {
    messages: {
      fr: {
        metaTitle: "Modifier l'alerte"
      },
      en: {
        metaTitle: 'Edit alert'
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
