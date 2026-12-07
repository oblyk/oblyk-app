<!-- Port Vuetify 4 de components/layouts/AppDrawerPartial/AppDrawerAbout.vue -->
<template>
  <v-list
    nav
    density="compact"
  >
    <!-- Project -->
    <v-list-group value="project">
      <template #activator="{ props }">
        <v-list-item
          v-bind="props"
          :prepend-icon="mdiTerrain"
          :title="$t('components.layout.appDrawer.subHeaders.project')"
        />
      </template>

      <!-- Oblyk -->
      <v-list-item
        to="/oblyk"
        :prepend-icon="mdiTerrain"
        :title="$t('components.layout.appDrawer.oblyk')"
      />

      <!-- Indoor guidebook -->
      <v-list-item
        to="/about/indoor"
        :prepend-icon="mdiSourceBranch"
      >
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.indoor') }}
          <v-chip
            variant="flat"
            color="deep-purple-accent-4"
            class="ml-1 px-2"
            size="small"
          >
            Pro
          </v-chip>
        </v-list-item-title>
      </v-list-item>

      <!-- About -->
      <v-list-item
        exact
        to="/about"
        :prepend-icon="mdiInformationOutline"
        :title="$t('components.layout.appDrawer.about')"
      />

      <!-- Helps -->
      <v-list-item
        href="https://oblyk.github.io/app-user-doc"
        target="_blank"
        :prepend-icon="mdiSchool"
      >
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.helps') }}
          <v-icon
            :icon="mdiOpenInNew"
            size="small"
            end
          />
        </v-list-item-title>
      </v-list-item>

      <!-- Contact -->
      <v-list-item
        to="/contact"
        :prepend-icon="mdiEmail"
        :title="$t('components.layout.appDrawer.contact')"
      />
    </v-list-group>

    <!-- Toolbox -->
    <app-drawer-tool />

    <!-- News -->
    <v-list-item
      to="/articles"
      :prepend-icon="mdiBullhornOutline"
      :title="$t('components.layout.appDrawer.news')"
    />
  </v-list>
</template>

<script>
import {
  mdiBullhornOutline,
  mdiTerrain,
  mdiInformationOutline,
  mdiSchool,
  mdiEmail,
  mdiOpenInNew,
  mdiSourceBranch
} from '@mdi/js'
import AppDrawerTool from '~/components/layouts/AppDrawerPartial/AppDrawerTool'

export default {
  name: 'AppDrawerAbout',
  components: { AppDrawerTool },

  data () {
    return {
      mdiBullhornOutline,
      mdiTerrain,
      mdiInformationOutline,
      mdiSchool,
      mdiEmail,
      mdiOpenInNew,
      mdiSourceBranch
    }
  }
}
</script>
