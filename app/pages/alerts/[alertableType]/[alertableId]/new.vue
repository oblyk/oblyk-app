<template>
  <div>
    <page-header :title="$t('actions.addAlert')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <alert-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import AlertForm from '~/components/alerts/forms/AlertForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AlertForm },

  head () {
    return {
      title: this.$t('meta.alerts.alertable.new.title')
    }
  }
}
</script>
