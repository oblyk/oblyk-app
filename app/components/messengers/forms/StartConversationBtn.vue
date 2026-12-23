<template>
  <v-btn
    :variant="variant"
    :block="block"
    :loading="loadingStartConversation"
    :color="color"
    @click="startConversation()"
  >
    <v-icon
      size="small"
      start
    >
      {{ mdiMessageReplyText }}
    </v-icon>
    {{ $t('actions.writeMessage') }}
  </v-btn>
</template>

<script>
import { mdiMessageReplyText } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'StartConversationBtn',
  props: {
    user: {
      type: Object,
      required: true
    },
    block: {
      type: Boolean,
      required: false
    },
    variant: {
      type: String,
      default: 'outlined'
    },
    color: {
      type: String,
      default: 'primary'
    }
  },

  setup () {
    return {
      mdiMessageReplyText
    }
  },

  data () {
    return {
      loadingStartConversation: false
    }
  },

  methods: {
    startConversation () {
      this.loadingStartConversation = true
      const data = {
        conversation_users_attributes: [
          {
            id: null,
            user_id: this.user.id
          },
          {
            id: null,
            user_id: this.$auth.user.id
          }
        ]
      }
      new OblykApi(this.$axios, this.$auth)
        .post('/conversations', {
          conversation: data
        })
        .then((resp) => {
          this.$router.push(
            `/home/messenger/${resp.data.id}`
          )
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'conversation')
        })
        .finally(() => {
          this.loadingStartConversation = false
        })
    }
  }
}
</script>
