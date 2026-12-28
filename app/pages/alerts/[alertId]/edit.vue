<template>
  <div>
    <page-header :title="$t('components.alert.editAlert')" />
    <spinner v-if="!alert" />
    <v-container v-if="alert">
      <v-row class="justify-center">
        <v-col class="global-form-width">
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
import PageHeader from '~/components/layouts/PageHeader'
import Spinner from '~/components/layouts/Spiner'
import AlertForm from '~/components/alerts/forms/AlertForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AlertForm, Spinner },
  mixins: [AlertConcern],

  head () {
    return {
      title: this.$t('meta.alerts.alert.edit.title')
    }
  }
}
</script>
