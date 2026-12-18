<template>
  <div v-if="$auth.loggedIn && gyms.length > 0">
    <v-list-subheader>
      {{ $t('components.layout.appDrawer.subHeaders.myGyms') }}
    </v-list-subheader>

    <v-list
      nav
      density="compact"
    >
      <v-list-item
        v-for="gym in gyms"
        :key="gym.id"
        :to="gym.app_paths.admin"
        link
      >
        <template #prepend>
          <v-avatar
            color="transparent"
            rounded="sm"
            size="28"
          >
            <v-img
              :src="imageVariant(gym.attachments.logo, { fit: 'crop', width: 50, height: 50 })"
              :alt="`logo ${gym.name}`"
              rounded="sm"
            />
          </v-avatar>
        </template>
        <v-list-item-title>
          {{ gym.name }}
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </div>
</template>

<script>
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'

export default {
  name: 'MyGyms',
  mixins: [ImageVariantHelpers],

  computed: {
    gyms () {
      const gymList = []
      for (const gym of this.$auth.user.administered_gyms) {
        gymList.push(gym)
      }
      return gymList
    }
  }
}
</script>
