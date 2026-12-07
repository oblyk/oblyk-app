<template>
  <div class="mt-2">
    <v-tabs
      height="30"
      class="transparent-tabs"
    >
      <v-tab
        :to="`${user.app_path}/ascents/outdoor`"
      >
        Outdoor
      </v-tab>
      <v-tab
        :to="`${user.app_path}/ascents/indoor`"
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
