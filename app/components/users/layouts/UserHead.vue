<template>
  <div>
    <v-img
      class="user-header-banner"
      :lazy-src="imageVariant(user.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
      :src="imageVariant(user.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })"
      :srcset="`
        ${imageVariant(user.attachments.banner, { fit: 'scale-down', width: 720, height: 720 })} 640w,
        ${imageVariant(user.attachments.banner, { fit: 'scale-down', width: 1080, height: 1080 })} 960w,
        ${imageVariant(user.attachments.banner, { fit: 'scale-down', width: 1920, height: 1920 })} 1200w`
      "
      cover
    />
    <div class="user-header-title d-flex">
      <div class="user-header-avatar-area">
        <v-avatar
          size="100"
          class="user-header-avatar"
          @click="avatarPictureDialog = true"
        >
          <v-img
            :lazy-src="imageVariant(user.attachments.avatar, { fit: 'crop', width: 50, height: 50 })"
            :src="imageVariant(user.attachments.avatar, { fit: 'crop', width: 1080, height: 1080 })"
            :alt="`logo ${user.full_name}`"
            cover
          />
        </v-avatar>
      </div>
      <div>
        <h1>
          {{ user.full_name }}
        </h1>
        <div class="mt-n1">
          <small class="text-disabled">
            @{{ user.slug_name }}
          </small>
          <v-btn
            variant="text"
            size="x-small"
            :to="itsMe ? '/home/community/followers' : `${user.app_path}/followers`"
          >
            {{ $t('common.followerCount', { count: user.followers_count }, user.followers_count) }}
          </v-btn>
        </div>
      </div>
    </div>

    <v-dialog
      v-model="avatarPictureDialog"
      max-width="500"
    >
      <v-img
        class="radius rounded"
        :src="imageVariant(user.attachments.avatar, { fit: 'scale-down', width: 1080, height: 1080 })"
        :alt="`avatar ${user.full_name}`"
        cover
      />
    </v-dialog>
  </div>
</template>

<script>
import { mdiDotsVertical } from '@mdi/js'
import { DateHelpers } from '@/mixins/DateHelpers'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'UserHead',
  mixins: [DateHelpers, ImageVariantHelpers],
  props: {
    user: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiDotsVertical
    }
  },

  data () {
    return {
      avatarPictureDialog: false
    }
  },

  computed: {
    itsMe () {
      return (this.$auth.loggedIn && this.$auth.user.uuid === this.user.uuid)
    }
  }
}
</script>
<style lang="scss">
.user-header-banner {
  height: 300px;
  border-radius: 15px;
  max-height: 100%;
  .change-user-banner {
    float: right;
    margin-right: 5px;
    margin-top: 5px;
  }
  .user-header-banner-action {
    position: absolute;
    bottom: 10px;
    right: 10px;
  }
}
.update-banner-btn, .update-avatar-btn {
  background-color: black;
  border-style: solid;
  border-width: 2px;
}
.user-header-title {
  padding: 0 0.5em 0 1em;
  bottom: 0;
  .user-header-avatar-area {
    max-width: 100px;
    margin-right: 10px;
    margin-top: -50px;
    position: relative;
    .user-header-avatar {
      border-width: 6px;
      border-style: solid;
    }
    .user-header-avatar-action {
      position: absolute;
      bottom: 5px;
      right: 5px;
    }
  }
  h1 {
    font-size: 1.60em;
    line-height: 1.1;
    .v-avatar {
      vertical-align: middle;
    }
  }
}
.v-theme--light {
  .user-header-title .user-header-avatar-area .user-header-avatar {
    border-color: rgb(240, 240, 245);
    background-color: rgb(225, 225, 225);
  }
  .update-avatar-btn {
    border-color: #f0f0f5;
    color: white;
  }
  .update-banner-btn {
    border-color: white;
  }
}
.v-theme--dark {
  .user-header-title .user-header-avatar-area .user-header-avatar {
    border-color: rgb(18, 18, 18);
    background-color: rgb(30, 30, 30);
  }
  .update-avatar-btn {
    border-color: black;
  }
  .update-banner-btn {
    border-color: white;
  }
}

@media only screen and (max-width: 600px) {
  .user-header-banner {
    height: 150px;
  }
}
</style>
