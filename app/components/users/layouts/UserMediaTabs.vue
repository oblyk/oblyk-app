<template>
  <v-tabs
    show-arrows
    height="30"
  >
    <!-- Photos -->
    <v-tab :to="`${user.app_path}/media/photos`" replace>
      {{ user.photos_count }}
      {{ $t('components.user.tabs.photos') }}
    </v-tab>

    <!-- Videos -->
    <v-tab :to="`${user.app_path}/media/videos`" replace>
      {{ user.videos_count }}
      {{ $t('components.user.tabs.videos') }}
    </v-tab>
  </v-tabs>
</template>

<script>
export default {
  name: 'UserMediaTabs',
  props: {
    user: {
      type: Object,
      required: true
    }
  }
}
</script>
