<template>
  <div>
    <v-row>
      <v-col>
        <p class="text-center mb-7">
          <v-icon size="x-large">
            {{ mdiLock }}
          </v-icon>
        </p>
        <p class="text-center mb-4">
          {{ $t('components.gym.administratorRequired') }}
        </p>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mdiLock } from '@mdi/js'

definePageMeta({ orphanRoute: true })

export default {
  props: {
    gym: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiLock
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Administrateur requis'
      },
      en: {
        metaTitle: 'Required administrator'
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
