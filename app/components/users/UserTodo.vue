<template>
  <div v-if="offerToUploadBanner || offerToUploadAvatar">
    <p class="mb-1">
      <small class="font-weight-medium">
        <v-icon color="primary" start size="small">
          {{ mdiOrderBoolAscendingVariant }}
        </v-icon>
        TODO
      </small>
    </p>

    <v-card
      v-if="offerToUploadBanner"
      class="pa-1 d-flex mb-1"
    >
      <v-btn variant="outlined" to="/home/settings/banner?back_to=/home">
        <v-icon start>
          {{ mdiPanoramaVariant }}
        </v-icon>
        {{ $t('actions.changeMyBanner') }}
      </v-btn>
      <v-btn
        class="ml-auto"
        icon
        variant="text"
        @click="no('Banner')"
      >
        <v-icon>
          {{ mdiClose }}
        </v-icon>
      </v-btn>
    </v-card>

    <v-card
      v-if="offerToUploadAvatar"
      class="pa-1 d-flex"
    >
      <v-btn variant="outlined" to="/home/settings/avatar?back_to=/home">
        <v-icon start>
          {{ mdiAccountCircle }}
        </v-icon>
        {{ $t('actions.changeMyAvatar') }}
      </v-btn>
      <v-btn
        class="ml-auto"
        icon
        variant="text"
        @click="no('Avatar')"
      >
        <v-icon>
          {{ mdiClose }}
        </v-icon>
      </v-btn>
    </v-card>
  </div>
</template>
<script>
import { mdiOrderBoolAscendingVariant, mdiClose, mdiPanoramaVariant, mdiAccountCircle } from '@mdi/js'

export default {
  name: 'UserTodo',

  setup () {
    return {
      mdiClose,
      mdiPanoramaVariant,
      mdiOrderBoolAscendingVariant,
      mdiAccountCircle
    }
  },

  data () {
    return {
      offerToUploadBanner: true,
      offerToUploadAvatar: true
    }
  },

  mounted () {
    this.setOffer()
  },

  methods: {
    no (type) {
      localStorage.setItem(`dontAskMeAgainAbout${type}`, 'true')
      this.setOffer()
    },

    setOffer () {
      this.offerToUploadBanner = !(this.$auth.user.attachments.banner.attached || localStorage.getItem('dontAskMeAgainAboutBanner') === 'true')
      this.offerToUploadAvatar = !(this.$auth.user.attachments.avatar.attached || localStorage.getItem('dontAskMeAgainAboutAvatar') === 'true')
    }
  }
}
</script>
