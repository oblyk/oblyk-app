<template>
  <div>
    <spinner v-if="!currentUser" />

    <v-container
      v-else
      style="max-width: 1000px"
    >
      <user-head :user="currentUser" />

      <!-- DASH BOARD ACCESS -->
      <client-only>
        <v-row class="mt-0 mt-md-5">
          <v-col>
            <div
              class="mx-auto"
              :style="$vuetify.display.mobile ? null : 'max-width: 430px'"
            >
              <!-- FRIENDS ASCENTS -->
              <friend-ascents class="mb-6 mb-md-6" />

              <user-todo
                v-if="$vuetify.display.mobile"
                class="mb-6"
              />

              <user-fast-access
                v-if="$vuetify.display.mobile"
                class="mb-6"
              />

              <!-- PUBLICATION -->
              <div v-intersect="loadPublications">
                <publication-list
                  v-if="showPublication"
                  :publishable="currentUser"
                  publishable-type="CurrentUser"
                />
              </div>
            </div>
          </v-col>

          <!-- RIGHT SIDE BAR, ONLY ON DESKTOP -->
          <v-col
            v-intersect="loadDesktopRightSideBar"
            cols="5"
            class="d-none d-md-block"
          >
            <div style="position: sticky; top: 70px;">
              <dashboard-desktop-sidebar v-if="showDesktopRightSideBar" />
            </div>
          </v-col>
        </v-row>
      </client-only>
    </v-container>
  </div>
</template>

<script>
import { CurrentUserConcern } from '~/concerns/CurrentUserConcern'
import Spinner from '~/components/layouts/Spiner'
import UserHead from '~/components/users/layouts/UserHead'
import FriendAscents from '~/components/users/FriendAscents'
import UserTodo from '~/components/users/UserTodo'
import UserFastAccess from '~/components/users/UserFastAccess'
const DashboardDesktopSidebar = defineAsyncComponent(() => import('~/components/users/DashboardDesktopSidebar'))
const PublicationList = defineAsyncComponent(() => import('~/components/publications/PublicationList'))

definePageMeta({ middleware: ['auth'] })

export default {
  components: {
    UserFastAccess,
    UserTodo,
    DashboardDesktopSidebar,
    FriendAscents,
    PublicationList,
    UserHead,
    Spinner
  },
  mixins: [CurrentUserConcern],

  data () {
    return {
      showPublication: false,
      showDesktopRightSideBar: false
    }
  },

  head () {
    return {
      title: this.$t('metaTitle')
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Mon profil Oblyk'
      },
      en: {
        metaTitle: 'My Oblyk profile'
      }
    }
  },

  methods: {
    loadPublications (isIntersecting) {
      if (isIntersecting) {
        this.showPublication = true
      }
    },

    loadDesktopRightSideBar (isIntersecting) {
      if (isIntersecting) {
        this.showDesktopRightSideBar = true
      }
    }
  }
}
</script>
