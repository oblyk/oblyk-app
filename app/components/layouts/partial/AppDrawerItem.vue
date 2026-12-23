<template>
  <v-list-item
    :to="url ? url : null"
    :link="url !== undefined"
  >
    <template v-if="icon" #prepend>
      <v-icon
        :color="iconColor"
      >
        {{ icon }}
      </v-icon>
    </template>
    <v-list-item-title>
      {{ title }}
    </v-list-item-title>
  </v-list-item>
</template>
<script>
export default {
  name: 'AppDrawerItem',
  props: {
    url: {
      type: String,
      required: false,
      default: null
    },
    icon: {
      type: Object,
      required: false,
      default: null
    },
    iconColor: {
      type: String,
      required: false,
      default: 'current'
    },
    title: {
      type: String,
      required: true
    }
  }
}
</script>
