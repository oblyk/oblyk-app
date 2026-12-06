import OblykApi from '~/services/oblyk-api/OblykApi'

export const ConversationConcern = {
  data () {
    return {
      conversation: null,
      loadingConversation: true
    }
  },

  created () {
    if (this.$route.params.conversationId) { this.getConversation() }
  },

  methods: {
    getConversation () {
      this.loadingConversation = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/conversations/${this.$route.params.conversationId}`)
        .then((resp) => {
          this.conversation = resp.data
        })
        .catch((err) => {
          this.$root.$emit('alertFromApiError', err, 'conversation')
        })
        .finally(() => {
          this.loadingConversation = false
        })
    }
  }
}
