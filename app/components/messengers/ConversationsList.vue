<template>
  <div>
    <v-list
      v-if="conversations && conversations.length > 0"
      class="pt-0"
      bg-color="transparent"
      lines="two"
    >
      <conversation-item-list
        v-for="conversation in conversations"
        :key="conversation.id"
        :conversation="conversation"
      />
    </v-list>
    <p
      v-else
      class="text-center text-disabled mt-4 px-4 mb-4"
    >
      {{ $t('components.messenger.noConversation') }}
    </p>
  </div>
</template>

<script>
import ConversationItemList from '@/components/messengers/ConversationItemList'

export default {
  name: 'ConversationList',
  components: { ConversationItemList },
  props: {
    user: {
      type: Object,
      required: true
    },
    conversations: {
      type: Array,
      default: null
    }
  }
}
</script>
