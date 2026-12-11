<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('actions.addWebGuideBook') }}
        </h2>
        <guide-book-web-form
          submit-methode="post"
          :crag-id="$route.params.cragId"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import GuideBookWebForm from '~/components/guideBookWebs/forms/GuideBookWebForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GuideBookWebForm },

  head () {
    return {
      title: this.$t('meta.crags.crag.newWebGuideBook.title')
    }
  }
}
</script>
