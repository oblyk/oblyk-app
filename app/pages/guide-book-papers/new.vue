<template>
  <div>
    <page-header :title="$t('actions.addGuideBook')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <guide-book-paper-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import GuideBookPaperForm from '~/components/guideBookPapers/forms/GuideBookPaperForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GuideBookPaperForm },

  head () {
    return {
      title: this.$t('meta.guideBookPapers.new.title')
    }
  }
}
</script>
