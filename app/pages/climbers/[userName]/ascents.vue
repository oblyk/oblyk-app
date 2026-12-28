<template>
  <div class="mt-2">
    <v-tabs
      height="30"
    >
      <v-tab
        :to="`${user.app_path}/ascents/outdoor`"
        replace
      >
        Outdoor
      </v-tab>
      <v-tab
        :to="`${user.app_path}/ascents/indoor`"
        replace
      >
        Indoor
      </v-tab>
    </v-tabs>

    <nuxt-page :user="user" />
  </div>
</template>

<script>
definePageMeta({ scrollToTop: true })

export default {
  props: {
    user: {
      type: Object,
      required: true
    }
  }
}
</script>
