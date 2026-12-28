<template>
  <div>
    <page-header
      :title="$t('actions.editName', { name: guideBookWeb?.name || '…' })"
      :back-to="guideBookWeb?.crag?.app_path"
    />
    <v-container v-if="guideBookWeb">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <guide-book-web-form
            :guide-book-web="guideBookWeb"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GuideBookWebConcern, useGuideBookWebConcern } from '~/concerns/GuideBookWebConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookWebForm from '~/components/guideBookWebs/forms/GuideBookWebForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GuideBookWebForm },
  mixins: [GuideBookWebConcern],

  setup () {
    return useGuideBookWebConcern()
  },

  head () {
    return {
      title: this.$t('meta.guideBookWebs.guideBookWeb.edit.title')
    }
  }
}
</script>
