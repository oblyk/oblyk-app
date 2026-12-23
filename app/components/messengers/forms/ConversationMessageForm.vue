<template>
  <v-form
    class="d-flex"
    @submit.prevent="submit()"
  >
    <div class="flex-grow-1 flex-shrink-0">
      <v-textarea
        v-model="data.body"
        variant="outlined"
        :label="$t('models.conversationMessage.body')"
        hide-details
        :rows="3"
        @keydown="onKeyDown"
        @keyup="saveDraft"
      />
    </div>
    <div class="flex-grow-0 flex-shrink-1 d-flex flex-column justify-center pl-1 text-center">
      <v-btn
        size="large"
        :loading="messageSending"
        icon
        variant="text"
        @click="submit()"
      >
        <v-icon>
          {{ mdiSend }}
        </v-icon>
      </v-btn>
      <small
        class="text-disabled d-none d-md-block"
        style="font-size: 0.7em"
      >
        ctrl+ent
      </small>
    </div>
  </v-form>
</template>

<script>
import { mdiSend } from '@mdi/js'
import { FormHelpers } from '@/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'ConversationMessageForm',
  mixins: [FormHelpers],
  props: {
    conversationMessage: {
      type: Object,
      default: null
    },
    conversation: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiSend
    }
  },

  data () {
    return {
      messageSending: false,
      draftStorageKey: `draftConversationMessage:${this.conversation.id}`,
      data: {
        id: (this.conversationMessage || {}).id,
        conversation_id: (this.conversationMessage || {}).conversation_id || this.conversation.id,
        body: (this.conversationMessage || {}).body
      }
    }
  },

  mounted () {
    if (!this.isEditingForm()) {
      this.data.body = localStorage.getItem(this.draftStorageKey) || ''
    }
  },

  methods: {
    onKeyDown (event) {
      if (event.key === 'Enter' && event.ctrlKey) {
        this.submit()
      }
    },

    saveDraft () {
      if (!this.isEditingForm()) {
        localStorage.setItem(this.draftStorageKey, this.data.body)
      }
    },

    submit () {
      if (this.data.body === null || this.data.body === '') {
        return false
      }

      this.messageSending = true
      const promise = (this.isEditingForm())
        ? new OblykApi(this.$axios, this.$auth).put(`/conversations/${this.data.conversation_id}/conversation_messages/${this.data.id}`, {
          conversation_message: this.data
        })
        : new OblykApi(this.$axios, this.$auth).post(`/conversations/${this.data.conversation_id}/conversation_messages`, {
          conversation_message: this.data
        })

      promise
        .then((resp) => {
          this.data.body = null
          localStorage.removeItem(this.draftStorageKey)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'conversationMessage')
        })
        .then(() => {
          this.messageSending = false
        })
    }
  }
}
</script>
