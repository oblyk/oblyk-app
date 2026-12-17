<template>
  <v-btn
    :disabled="!$auth.loggedIn"
    :size="small ? 'small' : undefined"
    :theme="dark ? 'dark' : undefined"
    :class="dark ? 'text-white' : null"
    variant="text"
    :icon="icon"
    :title="iLikeIt ? $t('components.like.IAlreadyIt') : $t('actions.like')"
    :loading="requesting"
    @click.prevent="likeOrUnlike"
  >
    {{ likeCount }}
    <v-icon
      :class="likeCount > 0 ? 'ml-1' : null"
      :size="small ? 'small' : iconSize"
      :color="iLikeIt ? 'red' : 'primary'"
    >
      {{ iLikeIt ? mdiHeart : mdiHeartOutline }}
    </v-icon>
  </v-btn>
</template>

<script>
import { mdiHeart, mdiHeartOutline } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'
import { mapStores } from 'pinia'
import { useLikesStore } from '~/stores/likes'

export default {
  name: 'LikeBtn',
  props: {
    likeableType: {
      type: String,
      required: true
    },
    likeableId: {
      type: [Number, String],
      required: true
    },
    initialLikeCount: {
      type: [Number, String],
      default: null
    },
    dark: {
      type: Boolean,
      default: false
    },
    small: {
      type: Boolean,
      default: true
    },
    iconSize: {
      type: [String, Number],
      default: null
    },
    icon: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return {
      mdiHeart,
      mdiHeartOutline
    }
  },

  data () {
    return {
      requesting: false,
      likeCount: this.initialLikeCount || null
    }
  },

  computed: {
    ...mapStores(useLikesStore),

    iLikeIt () {
      return this.likesStore.storedLikes[this.likeableType]?.includes(this.likeableId)
    }
  },

  methods: {
    likeOrUnlike () {
      this.requesting = true

      const data = {
        likeable_id: this.likeableId,
        likeable_type: this.likeableType
      }

      const promise = (this.iLikeIt) ? new OblykApi(this.$axios, this.$auth).delete(`/likes/${data.likeable_type}/${data.likeable_id}`) : new OblykApi(this.$axios, this.$auth).post('/likes', { like: data })

      promise
        .then((resp) => {
          this.likeCount = resp.data.likeable_likes_count
          this.syncLikes()
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'follow')
        })
    },

    syncLikes () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/likes')
        .then((resp) => {
          this.likesStore.storeLikes(resp.data)
        })
        .finally(() => {
          this.requesting = false
        })
    }
  }
}
</script>
