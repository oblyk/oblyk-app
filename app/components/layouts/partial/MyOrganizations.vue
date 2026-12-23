<template>
  <div v-if="$auth.loggedIn && organizations.length > 0">
    <v-list-subheader>
      {{ $t('components.layout.appDrawer.subHeaders.myOrganizations') }}
    </v-list-subheader>

    <v-list
      nav
      density="compact"
    >
      <v-list-item
        v-for="(organization, index) in organizations"
        :key="`my-organization-${index}`"
        :to="organization.app_path"
        link
      >
        <template #prepend>
          <v-icon>
            {{ mdiCodeBrackets }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ organization.name }}
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </div>
</template>

<script>
import { mdiCodeBrackets } from '@mdi/js'

export default {
  name: 'MyOrganizations',

  setup () {
    return {
      mdiCodeBrackets
    }
  },

  computed: {
    organizations () {
      const organizations = []
      for (const organization of this.$auth.user.organizations) {
        organizations.push(organization)
      }
      return organizations
    }
  }
}
</script>
