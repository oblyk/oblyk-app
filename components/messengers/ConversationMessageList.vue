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
    this.$root.$on('receivedConversationMessage', (data) => {
      this.receivedConversationMessage(data)
    })
    this.$root.$emit('scrollToBottomConversation')
  },

  beforeDestroy () {
    this.$root.$off('receivedConversationMessage')
  },

  methods: {
    receivedConversationMessage (data) {
      this.messages.push(data)
      if (data.message_status === 'new_message') {
        setTimeout(() => {
          this.$root.$emit('scrollToBottomConversation')
        }, 500)
      }
    }
  }
}
</script>
