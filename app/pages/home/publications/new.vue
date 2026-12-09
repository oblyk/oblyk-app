<template>
  <v-container>
    <h3 class="mb-4">
      <v-icon color="primary" start>
        {{ mdiPen }}
      </v-icon>
      {{ $t('components.publication.shareSomething') }}
    </h3>
    <v-skeleton-loader
      v-if="!currentUser"
      type="article"
    />
    <publication-form
      v-else
      publishable-type="User"
      :publishable="currentUser"
    />
  </v-container>
</template>

<script>
import { mdiPen } from '@mdi/js'
import PublicationForm from '~/components/publications/forms/PublicationForm'
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PublicationForm },
  mixins: [CurrentUserConcern],

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Publier'
      },
      en: {
        metaTitle: 'Write'
      }
    }
  },

  setup () {
    return {
      mdiPen
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  }
}
</script>
