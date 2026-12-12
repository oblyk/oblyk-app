<template>
  <div>
    <p class="mb-1 font-weight-medium">
      <v-icon
        start
        color="primary"
      >
        {{ mdiHandshake }}
      </v-icon>
      {{ $t('components.user.youMayBeFamiliarWith') }}
    </p>
    <div class="d-flex overflow-x-auto">
      <v-card
        v-for="(user, userIndex) in users"
        :key="`user-index-${userIndex}`"
        :to="user.app_path"
        aria-haspopup="dialog"
        min-width="170"
        class="mr-2 rounded-sm"
        @click.capture="openUserPreview($event, user)"
      >
        <v-img
          :src="imageVariant(user.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
          height="230"
          width="170"
          class="rounded-sm d-flex align-end text-white"
          :alt="user.name"
          gradient="to bottom, rgba(0, 0, 0, 0) 20%, rgba(0, 0, 0, 0.6) 100%"
          cover
        >
          <v-theme-provider theme="dark">
            <div class="px-1 pb-1 text-center">
              <v-avatar>
                <v-img :src="imageVariant(user.attachments.avatar, { fit: 'scale-down', width: 100, height: 100 })" cover />
              </v-avatar>
              <p class="mb-1 text-truncate font-weight-bold">
                {{ user.full_name }}
              </p>
              <v-chip
                v-if="user.proximity.common_friends"
                variant="outlined"
                size="small"
                class="mb-1"
              >
                {{ $t('components.user.mutualFriend', { count: user.proximity.common_friends }, user.proximity.common_friends) }}
              </v-chip>
              <subscribe-btn
                :subscribe-id="user.id"
                subscribe-type="User"
                subscribe-label="actions.follow"
                unsubscribe-label="actions.followed"
                hide-icon
                small
                block
              />
            </div>
          </v-theme-provider>
        </v-img>
      </v-card>
      <v-skeleton-loader
        v-if="!noMoreDataToLoad"
        v-intersect="loadMoreFriends"
        type="image"
        class="rounded-sm"
        min-height="230"
        min-width="170"
      />
    </div>
  </div>
</template>

<script>
import { mdiSourceBranch, mdiHandshake } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import { PreviewDialogHelpers } from '~/mixins/PreviewDialogHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SubscribeBtn from '~/components/forms/SubscribeBtn'

export default {
  name: 'SuggestedFriends',
  components: { SubscribeBtn },
  mixins: [LoadingMoreHelpers, ImageVariantHelpers, PreviewDialogHelpers],

  setup () {
    return {
      mdiSourceBranch,
      mdiHandshake
    }
  },

  data () {
    return {
      loading: true,
      users: []
    }
  },

  mounted () {
    this.getSuggestedFriends()
  },

  methods: {
    // Vrai lien vers le profil ; un clic simple ouvre l'aperçu (intercepté en capture, avant la navigation).
    // Un clic sur le bouton « Suivre » de la carte est laissé à ce bouton
    openUserPreview (event, user) {
      if (event.target.closest('.v-btn')) { return }
      this.previewLinkClick(event, 'user', user.uuid)
    },

    getSuggestedFriends () {
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/suggested_friends', {
          page: this.page,
          per_page: 25
        })
        .then((resp) => {
          for (const user of resp.data) {
            this.users.push(user)
          }
          this.successLoadingMore(resp)
        })
        .catch(() => {
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.loading = false
          this.finallyMoreIsLoaded()
        })
    },

    loadMoreFriends (isIntersecting) {
      if (
        isIntersecting &&
        !this.noMoreDataToLoad &&
        !this.loadingMoreData
      ) {
        this.getSuggestedFriends()
      }
    }
  }
}
</script>
