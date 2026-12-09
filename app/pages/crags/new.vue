<template>
  <div>
    <page-header
      :title="$t('components.crag.newCrag')"
      back-to="/outdoor"
    />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.crag.newCrag') }}
          </h2>
          <crag-form submit-methode="post" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import CragForm from '~/components/crags/forms/CragForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, CragForm },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Ajouter une falaise'
      },
      en: {
        metaTitle: 'Create new crag'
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
