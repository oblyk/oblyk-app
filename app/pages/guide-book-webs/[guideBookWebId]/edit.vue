<template>
  <v-container v-if="guideBookWeb">
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4 text-truncate">
          {{ $t('actions.edit') }}
          {{ guideBookWeb.name }}
        </h2>
        <guide-book-web-form
          :guide-book-web="guideBookWeb"
          submit-methode="put"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GuideBookWebConcern, useGuideBookWebConcern } from '~/concerns/GuideBookWebConcern'
import GuideBookWebForm from '~/components/guideBookWebs/forms/GuideBookWebForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { GuideBookWebForm },
  mixins: [GuideBookWebConcern],

  setup () {
    return useGuideBookWebConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Modifier le topo web'
      },
      en: {
        metaTitle: 'Edit web guide'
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
