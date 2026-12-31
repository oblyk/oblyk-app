<template>
  <v-list-item
    :class="bordered ? 'border rounded' : null"
    :href="safeUrl(guideBookWeb.url)"
    target="_blank"
  >
    <template #prepend>
      <v-avatar rounded="0" size="48">
        <v-img
          src="/svg/web-guide-book-default.svg"
          max-width="48px"
          max-height="48px"
        />
      </v-avatar>
    </template>
      <v-list-item-title>
        {{ guideBookWeb.name }}
      </v-list-item-title>
      <v-list-item-subtitle>
        {{ guideBookWeb.url }}
      </v-list-item-subtitle>
  </v-list-item>
</template>

<script>
import { safeUrl } from '~/services/html/safeHtml'

export default {
  name: 'GuideBookWebListItem',
  props: {
    guideBookWeb: {
      type: Object,
      required: true
    },
    bordered: {
      type: Boolean,
      default: false
    }
  },

  setup () {
    return { safeUrl }
  }
}
</script>
