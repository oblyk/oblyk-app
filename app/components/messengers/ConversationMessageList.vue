<template>
  <div>
    <div
      v-for="(message, index) in messages"
      :key="message.id"
    >
      <conversation-message-item-list
        :previous-message="index !== 0 ? conversationMessages[index - 1] : null"
        :conversation-message="message"
      />
    </div>
  </div>
</template>

<script>
import ConversationMessageItemList from '@/components/messengers/ConversationMessageItemList'

export default {
  name: 'ConversationMessageList',
  components: { ConversationMessageItemList },
  props: {
    conversationMessages: {
      type: Array,
      default: null
    }
  },

  computed: {
    messages () {
      return this.conversationMessages
    }
  },

  mounted () {
    this.$bus.on('receivedConversationMessage', this.receivedConversationMessage)
    this.$bus.emit('scrollToBottomConversation')
  },

  beforeUnmount () {
    this.$bus.off('receivedConversationMessage', this.receivedConversationMessage)
  },

  methods: {
    receivedConversationMessage (data) {
      this.messages.push(data)
      if (data.message_status === 'new_message') {
        setTimeout(() => {
          this.$bus.emit('scrollToBottomConversation')
        }, 500)
      }
    }
  }
}
</script>
