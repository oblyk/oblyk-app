<template>
  <div>
    <p>
      <small class="font-weight-medium">
        <v-icon color="primary" start size="small" class="vertical-align-sub">
          {{ mdiCheckboxOutline }}
        </v-icon>
        {{ $t('components.friendAscents.title') }}
      </small>
    </p>
    <div
      v-if="loadingFiendsAscents"
      class="overflow-hidden text-no-wrap"
    >
      <div
        v-for="index in 8"
        :key="`skeleton-index-${index}`"
        class="text-center d-inline-block mr-1"
        style="width: 65px"
      >
        <v-skeleton-loader type="avatar" class="friend-ascents-skeleton__avatar" />
        <!-- The non-breaking space gives the line the same height as a first name -->
        <small class="font-weight-medium d-block position-relative">
          &nbsp;
          <v-skeleton-loader type="text" class="friend-ascents-skeleton__name" />
        </small>
      </div>
    </div>
    <div
      v-else
      class="overflow-x-auto text-no-wrap scroll-snap-type-x-mandatory"
    >
      <div
        v-for="(user, index) in users"
        :key="`user-index-${index}`"
        class="text-center d-inline-block mr-1 hoverable --snap-align-start"
        style="width: 65px"
        @click="showClimbingSession(user)"
      >
        <div style="position: relative;">
          <v-avatar size="60">
            <v-img
              :src="imageVariant(user.attachments.avatar, { fit: 'crop', width: 100, height: 100 })"
              alt="avatar"
              width="60"
              height="60"
              cover
            />
          </v-avatar>
          <v-chip
            v-if="user.last_ascent"
            :color="user.last_ascent.ascent_background_color"
            :class="user.last_ascent.ascent_text === null ? 'px-2' : 'px-1'"
            class="font-weight-medium"
            :style="{ color: user.last_ascent.ascent_text_color, position: 'absolute', top: '1px', right: 0 }"
            size="x-small"
            variant="flat"
          >
            {{ user.last_ascent.ascent_text }}
          </v-chip>
          <div
            v-if="user.last_ascent && user.last_ascent.released_at_is"
            style="position: absolute; bottom: 0; width: 100%"
            class="text-center"
          >
            <v-chip
              color="blue-darken-1"
              size="x-small"
              class="text-white font-weight-medium px-1"
              variant="flat"
            >
              {{ $t(`components.friendAscents.releasedAtIs.${user.last_ascent.released_at_is}`) }}
            </v-chip>
          </div>
        </div>
        <small class="font-weight-medium text-truncate d-block">
          {{ user.first_name }}
        </small>
      </div>
      <div
        v-if="!noMoreDataToLoad"
        v-intersect="onBottomPage"
        class="text-center d-inline-block mr-1 hoverable mr-1"
        style="width: 65px"
      >
        <div style="position: relative;">
          <v-avatar size="60">
            <v-img
              alt="avatar"
              width="60"
              height="60"
              cover
            />
          </v-avatar>
          <div class="text-center">
            <small class="font-weight-medium text-truncate d-block">
              ...
            </small>
          </div>
        </div>
      </div>
    </div>

    <v-card
      v-if="!loadingFiendsAscents && users.length === 0"
      class="text-center"
    >
      <div class="inset-box-shadow pa-4 text-disabled">
        <small>
          <nuxt-link to="/community/search">{{ $t('components.friendAscents.followYourMates') }}</nuxt-link>
          {{ $t('components.friendAscents.forSeeTheirLastAscents') }}
        </small>
      </div>
    </v-card>

    <!-- CLIMBING SESSION MODAL -->
    <v-dialog
      v-model="friendAscentDialog"
      max-width="500"
    >
      <v-card
        v-if="modalUser"
        style="position: relative"
      >
        <v-img
          height="200"
          class="text-white align-end"
          gradient="to bottom, rgba(0,0,0,.1), rgba(0,0,0,.5)"
          style="position: sticky; top: 0; z-index: 2"
          :src="imageVariant(modalUser.attachments.banner, { fit: 'crop', width: 720, height: 720 })"
          cover
        >
          <v-card-title class="d-flex">
            <div class="d-flex align-items-center">
              <v-avatar
                v-if="modalUser.attachments.avatar.attached"
                size="60"
                class="mr-2"
              >
                <v-img
                  :src="imageVariant(modalUser.attachments.avatar, { fit: 'crop', width: 100, height: 100 })"
                  alt="avatar"
                  width="60"
                  height="60"
                  cover
                />
              </v-avatar>
              <div>
                <div>
                  {{ modalTitle }}
                </div>
                <v-chip
                  :to="modalUser.app_path"
                  theme="dark"
                  size="x-small"
                  variant="outlined"
                  class="mt-n6"
                >
                  {{ $t('actions.see') }}
                </v-chip>
              </div>
            </div>
            <v-btn
              icon
              variant="text"
              theme="dark"
              class="ml-auto"
              @click="closeModal"
            >
              <v-icon>
                {{ mdiClose }}
              </v-icon>
            </v-btn>
          </v-card-title>
        </v-img>
        <v-card-text class="pt-2">
          <climbing-session
            :key="`climbing-session-${modalUser.user_uuid}`"
            :filters="{ user_uuid: modalUser.user_uuid }"
            column-mode
            guest-mode
          />
        </v-card-text>
        <v-card-actions style="position: sticky; bottom: 0;">
          <v-btn
            v-if="prevUser"
            elevation="0"
            color="primary"
            @click="showClimbingSession(prevUser)"
          >
            <v-icon start>
              {{ mdiArrowLeft }}
            </v-icon>
            {{ prevUser.first_name }}
          </v-btn>
          <v-spacer />
          <v-btn
            v-if="nextUser"
            elevation="0"
            color="primary"
            @click="showClimbingSession(nextUser)"
          >
            {{ nextUser.first_name }}
            <v-icon end>
              {{ mdiArrowRight }}
            </v-icon>
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { mdiArrowLeft, mdiArrowRight, mdiClose, mdiCheckboxOutline } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { LoadingMoreHelpers } from '~/mixins/LoadingMoreHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import ClimbingSession from '~/components/climbingSessions/ClimbingSession'

export default {
  name: 'FriendAscents',
  components: { ClimbingSession },
  mixins: [ImageVariantHelpers, LoadingMoreHelpers],

  setup () {
    return {
      mdiArrowLeft,
      mdiArrowRight,
      mdiClose,
      mdiCheckboxOutline
    }
  },

  data () {
    return {
      loadingFiendsAscents: true,
      friendAscentDialog: false,
      modalTitle: '',
      modalUser: null,
      climbingSession: null,
      loadingClimbingSession: true,
      users: []
    }
  },

  computed: {
    userIndex () {
      if (this.modalUser === null) {
        return null
      }
      for (const userIndex in this.users) {
        if (this.modalUser.user_uuid === this.users[userIndex].user_uuid) {
          return userIndex
        }
      }
      return null
    },

    prevUser () {
      if (this.userIndex === 0) {
        return null
      } else {
        return this.users[parseInt(this.userIndex) - 1]
      }
    },

    nextUser () {
      if (this.userIndex <= this.users.length - 1) {
        return this.users[parseInt(this.userIndex) + 1]
      } else {
        return null
      }
    }
  },

  mounted () {
    this.getFriendsAscents()
  },

  methods: {
    getFriendsAscents () {
      this.moreIsBeingLoaded()
      new OblykApi(this.$axios, this.$auth)
        .get('/current_users/climbing_sessions/friends_climbing_sessions', { page: this.page })
        .then((resp) => {
          for (const user of resp.data) {
            this.users.push(user)
          }
          this.successLoadingMore(resp, 10)
        })
        .catch(() => {
          this.failureToLoadingMore()
        })
        .finally(() => {
          this.finallyMoreIsLoaded()
          this.loadingFiendsAscents = false
        })
    },

    onBottomPage (isIntersecting) {
      if (
        isIntersecting &&
        !this.noMoreDataToLoad &&
        !this.loadingMoreData
      ) {
        this.getFriendsAscents()
      }
    },

    showClimbingSession (user) {
      this.modalUser = user
      this.modalTitle = [user.first_name, user.last_name].join(' ')
      this.friendAscentDialog = true
    },

    closeModal () {
      this.friendAscentDialog = false
      this.modalUser = null
    }
  }
}
</script>

<style lang="scss" scoped>
.friend-ascents-skeleton__avatar {
  background: transparent;
  justify-content: center;

  :deep(.v-skeleton-loader__avatar) {
    margin: 0;
    width: 60px;
    min-width: 60px;
    max-width: 60px;
    height: 60px;
    min-height: 60px;
    max-height: 60px;
  }
}

.friend-ascents-skeleton__name {
  position: absolute;
  inset: 0;
  background: transparent;

  :deep(.v-skeleton-loader__text) {
    margin: 0 10px;
    height: 10px;
  }
}
</style>
