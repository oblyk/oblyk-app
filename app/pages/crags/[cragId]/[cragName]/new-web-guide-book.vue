<template>
  <div>
    <page-header :title="$t('actions.addWebGuideBook')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <guide-book-web-form
            submit-methode="post"
            :crag-id="$route.params.cragId"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookWebForm from '~/components/guideBookWebs/forms/GuideBookWebForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GuideBookWebForm },

  head () {
    return {
      title: this.$t('meta.crags.crag.newWebGuideBook.title')
    }
  }
}
</script>
