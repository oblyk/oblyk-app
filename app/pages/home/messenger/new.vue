<template>
  <div class="full-height overflow-y-auto">
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <div class="d-flex align-center mb-3">
            <v-btn
              icon
              variant="text"
              class="d-md-none mr-1"
              to="/home/messenger"
              :title="$t('components.messenger.backToConversations')"
            >
              <v-icon color="primary">
                {{ mdiArrowLeft }}
              </v-icon>
            </v-btn>
            <h3>
              {{ $t('actions.writeMessage') }}
            </h3>
          </div>
          <conversation-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { mdiArrowLeft } from '@mdi/js'
import ConversationForm from '~/components/messengers/forms/ConversationForm.vue'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { ConversationForm },

  setup () {
    return {
      mdiArrowLeft
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Nouvelle conversation'
      },
      en: {
        metaTitle: 'New conversation'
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
