<template>
  <client-only v-if="$auth.loggedIn">
    <v-btn
      class="subscribe-btn rounded-sm"
      :block="block"
      :variant="large || outlined ? 'outlined' : typeText || !large ? 'text' : undefined"
      :icon="!large"
      :loading="requesting"
      :title="label()"
      :color="textColor"
      :size="size !== null ? size : small ? 'small' : undefined"
      @click.prevent="changeSubscription()"
    >
      <v-icon
        v-if="!hideIcon"
        :start="large"
        :color="color()"
        :size="iconSize !== null ? iconSize : small ? 'small' : undefined"
      >
        {{ icon() }}
      </v-icon>
      <span v-if="large">
        {{ label() }}
      </span>
    </v-btn>
  </client-only>
</template>

<script>
import { mdiStar, mdiStarOutline } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'SubscribeBtn',
  props: {
    subscribeType: {
      type: String,
      required: true
    },
    subscribeId: {
      type: [Number, String],
      required: true
    },
    incrementable: {
      type: Boolean,
      default: false
    },
    large: {
      type: Boolean,
      default: true
    },
    followedIcon: {
      type: String,
      default: mdiStar
    },
    followedColor: {
      type: String,
      default: 'amber'
    },
    waitingFollowColor: {
      type: String,
      default: 'pink'
    },
    unfollowedIcon: {
      type: String,
      default: mdiStarOutline
    },
    subscribeLabel: {
      type: String,
      default: 'actions.subscribe'
    },
    unsubscribeLabel: {
      type: String,
      default: 'actions.unsubscribe'
    },
    requestMadeLabel: {
      type: String,
      default: 'actions.cancelRequest'
    },
    typeText: {
      type: Boolean,
      default: false
    },
    textColor: {
      type: String,
      default: ''
    },
    block: {
      type: Boolean,
      required: false
    },
    outlined: {
      type: Boolean,
      required: false
    },
    small: {
      type: Boolean,
      default: false
    },
    // Taille du bouton (prioritaire sur `small`) : nom Vuetify ('x-small'…'x-large') ou nombre de pixels
    // (bouton icône carré de cette taille, par exemple 36 pour s'aligner sur un bouton texte)
    size: {
      type: [String, Number],
      default: null
    },
    iconSize: {
      type: Number,
      default: null
    },
    hideIcon: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiStar,
      mdiStarOutline
    }
  },

  data () {
    return {
      requesting: false
    }
  },

  mounted () {
    if (this.$auth.loggedIn) {
      if (this.subscribed() && this.incrementable) {
        new OblykApi(this.$axios, this.$auth).put('/follows/increment', { followable_type: this.subscribeType, followable_id: this.subscribeId })
      }
    }
  },

  methods: {
    subscribed () {
      return ['subscribe', 'subscribeRequestMade'].includes(this.subscribedStatus())
    },

    subscribedStatus () {
      let IAmSubscribed = 'unsubscribe'
      for (const subscribe of this.$auth.user.subscribes) {
        if (subscribe.followable_type === this.subscribeType && subscribe.followable_id === this.subscribeId) {
          IAmSubscribed = subscribe.accepted ? 'subscribe' : 'subscribeRequestMade'
        }
      }
      return IAmSubscribed
    },

    icon () {
      return this.subscribed() ? this.followedIcon : this.unfollowedIcon
    },

    color () {
      return this.subscribed() ? this.followedColor : ''
    },

    label () {
      if (this.subscribed()) {
        return this.subscribedStatus() === 'subscribe' ? this.$t(this.unsubscribeLabel) : this.$t(this.requestMadeLabel)
      } else {
        return this.$t(this.subscribeLabel)
      }
    },

    changeSubscription () {
      if (this.subscribed()) {
        if (!confirm(this.$t('actions.areYouSur').toString())) {
          return false
        }
      }

      this.requesting = true

      const data = {
        followable_id: this.subscribeId,
        followable_type: this.subscribeType
      }

      const promise = (this.subscribed()) ? new OblykApi(this.$axios, this.$auth).delete('/follows', data) : new OblykApi(this.$axios, this.$auth).post('/follows', data)

      promise
        .then(() => {
          this.$auth.fetchUser()
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'follow')
        })
        .finally(() => {
          this.requesting = false
        })
    }
  }
}
</script>

<style>
.subscribe-btn {
  font-family: "Roboto", sans-serif;
}
</style>
