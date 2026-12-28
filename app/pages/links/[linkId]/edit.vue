<template>
  <div>
    <page-header :title="$t('actions.editName', { name: link?.name || '…' })" />
    <v-container>
      <spinner v-if="loadingLink" />

      <v-row v-if="!loadingLink" class="justify-center">
        <v-col class="global-form-width">
          <link-form
            submit-methode="put"
            :link="link"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import LinkForm from '~/components/links/forms/LinkForm'
import { LinkConcern } from '~/concerns/LinkConcern'
import Spinner from '~/components/layouts/Spiner'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, Spinner, LinkForm },
  mixins: [LinkConcern],

  head () {
    return {
      title: this.$t('actions.editName', { name: this.link?.name })
    }
  }
}
</script>
