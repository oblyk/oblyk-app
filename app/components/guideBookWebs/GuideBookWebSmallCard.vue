<template>
  <div>
    <v-card
      flat
    >
      <v-list-item lines="three">
        <template #prepend>
          <v-avatar rounded="0" size="70">
            <v-img
              src="/svg/web-guide-book-default.svg"
              max-width="70px"
              max-height="70px"
            />
          </v-avatar>
        </template>
          <v-list-item-title class="font-weight-bold">
            <span class="vertical-align-middle">
              {{ guideBookWeb.name }}
              <client-only>
                <v-btn
                  v-if="$auth.loggedIn && $auth.user.uuid === guideBookWeb.user?.uuid"
                  icon
                  variant="text"
                  :to="`/guide-book-webs/${guideBookWeb.id}/edit?redirect_to=${$route.fullPath}`"
                >
                  <v-icon size="small">{{ mdiPencil }}</v-icon>
                </v-btn>
              </client-only>
            </span>
          </v-list-item-title>
          <v-list-item-subtitle class="mb-1 mt-n6 text-truncate">
            <a :href="safeUrl(guideBookWeb.url)" class="vertical-align-middle">
              {{ guideBookWeb.url }}
            </a>
          </v-list-item-subtitle>
      </v-list-item>
    </v-card>
  </div>
</template>

<script>
import { mdiPencil } from '@mdi/js'
import { safeUrl } from '~/services/html/safeHtml'

export default {
  name: 'GuideBookWebSmallCard',
  props: {
    guideBookWeb: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      safeUrl,
      mdiPencil
    }
  }
}
</script>
