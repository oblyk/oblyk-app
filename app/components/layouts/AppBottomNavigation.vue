<template>
  <v-bottom-navigation
    grow
    :height="isIOS ? 70 : 60"
    class="oblyk-bottom-navigation border-top"
    :class="isIOS ? 'ios-bottom-navigation' : 'android-bottom-navigation'"
  >
    <v-btn
      aria-label="Open menu"
      value="menu"
      :class="haveNewNotification ? 'new-notification-badge' : null"
      @click="inverseDrawer"
    >
      <v-icon size="26">
        {{ mdiMenu }}
      </v-icon>
      <span>
        {{ $t('components.layout.appBar.menu') }}
      </span>
    </v-btn>
    <v-btn
      :to="$route.path === '/indoor' ? '/indoor/search' : '/indoor'"
      value="indoor"
      class="indoor-btn"
    >
      <v-icon size="26" :color="oblykEnvironment === 'indoor' ? 'indoor' : 'primary'">
        {{ oblykIndoor }}
      </v-icon>
      <span>
        Indoor
      </span>
    </v-btn>

    <v-btn
      :to="$route.path === '/outdoor' ? '/outdoor/search/crags' : '/outdoor'"
      value="outdoor"
      class="outdoor-btn"
    >
      <v-icon size="26" :color="oblykEnvironment === 'outdoor' ? 'outdoor' : 'primary'">
        {{ mdiTerrain }}
      </v-icon>
      <span>
        Outdoor
      </span>
    </v-btn>

    <v-btn
      :to="$route.path === '/community' ? '/community/search' : '/community'"
      value="community"
      class="community-btn"
    >
      <v-icon size="26" :color="oblykEnvironment === 'community' ? 'community' : 'primary'">
        {{ oblykPartner }}
      </v-icon>
      <span>
        Commu'
      </span>
    </v-btn>

    <v-btn
      :to="$auth.loggedIn ? '/home' : '/'"
      value="home"
    >
      <svg
        class="oblyk-bottom-navigation-logo"
        :class="oblykLogoClass"
        viewBox="0 0 10.054166 10.054166"
        height="27"
        width="35"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M 4.4298964,4.2390636 6.4357839,2.2107931 9.2531882,5.0281974 6.4357839,7.8456017 2.6792446,4.0890607 0.80097503,5.9673303 2.6792446,7.8456017 3.7579684,6.7668798"
          style="fill:none;fill-rule:evenodd;stroke-width:0.8;stroke-linecap:butt;stroke-linejoin:miter;stroke-miterlimit:4;stroke-opacity:1"
        />
      </svg>
      <span>
        {{ $t('components.layout.appDrawer.home') }}
      </span>
    </v-btn>
  </v-bottom-navigation>
</template>

<script>
import { mdiMenu, mdiTerrain, mdiCircle } from '@mdi/js'
import { oblykIndoor, oblykPartner } from '~/assets/oblyk-icons'
import { mapStores } from 'pinia'
import { useNotificationStore } from '~/stores/notification'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  name: 'AppBottomNavigation',
  props: {
    inverseDrawer: {
      type: Function,
      required: true
    }
  },

  setup () {
    return {
      mdiCircle,
      mdiMenu,
      mdiTerrain,
      oblykIndoor,
      oblykPartner
    }
  },

  data () {
    return {
      oblykLogoClass: 'oblyk-white'
    }
  },

  computed: {
    ...mapStores(useNotificationStore, useOblykEnvironmentStore),

    oblykEnvironment () {
      return this.oblykEnvironmentStore.getOblykEnvironment
    },

    haveNewNotification () {
      return this.notificationStore.newNotification
    },

    isIOS () {
      return [
        'iPad Simulator',
        'iPhone Simulator',
        'iPod Simulator',
        'iPad',
        'iPhone',
        'iPod'
      ].includes(navigator.platform) || (navigator.userAgent.includes('Mac') && 'ontouchend' in document)
    }
  }
}
</script>

<style lang="scss">
.v-theme--dark.oblyk-bottom-navigation {
  background-color: #000000;
  border-top-color: rgb(30,30,30);
  .oblyk-bottom-navigation-logo {
    &.oblyk-white path {
      stroke: white;
    }
  }
  .v-btn {
    span:not(.v-icon) {
      color: white !important;
    }
  }
  .new-notification-badge {
    .v-icon {
      &:before {
        border-color: #121212;
      }
    }
  }
}
.v-theme--light.oblyk-bottom-navigation {
  .oblyk-bottom-navigation-logo {
    &.oblyk-white path {
      stroke: black;
    }
  }
  .v-btn {
    span:not(.v-icon) {
      color: black !important;
    }
  }
  .new-notification-badge {
    .v-icon {
      &:before {
        border-color: #ffffff;
      }
    }
  }
}
.android-bottom-navigation {
  .v-btn {
    padding-bottom: 5px !important;
  }
}
.ios-bottom-navigation {
  .v-btn {
    padding-bottom: 15px !important;
  }
}
.oblyk-bottom-navigation {
  box-shadow: none !important;
  z-index: 5 !important;
  .v-btn {
    min-width: 65px !important;
    span:not(.v-icon) {
      color: white !important;
    }
    /* No overlay on the active button; it is kept for keyboard focus */
    &:not(:focus-visible) > .v-btn__overlay {
      opacity: 0;
    }
  }
  .oblyk-bottom-navigation-logo {
    margin-top: -3px;
  }
  .new-notification-badge {
    .v-icon {
      &:before {
        content: '';
        height: 16px;
        width: 16px;
        background-color: rgb(244, 67, 54);
        border-style: solid;
        border-width: 3px;
        border-radius: 50%;
        position: absolute;
        top: -3px;
        right: -6px;
        animation: notification-pulse-animation 3s infinite;
      }
    }
  }
}
@keyframes notification-pulse-animation {
  0% {
    transform: scale(100%);
    background-color: rgb(244, 67, 54);
  }
  25% {
    transform: scale(120%);
    background-color: rgb(255, 99, 89);
  }
  100% {
    transform: scale(100%);
    background-color: rgb(244, 67, 54);
  }
}
</style>
