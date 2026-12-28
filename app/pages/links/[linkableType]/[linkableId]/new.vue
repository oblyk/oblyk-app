<template>
  <div>
    <page-header :title="$t('actions.addLink')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <link-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import LinkForm from '~/components/links/forms/LinkForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, LinkForm },

  head () {
    return {
      title: this.$t('meta.links.linkable.new.title')
    }
  }
}
</script>
