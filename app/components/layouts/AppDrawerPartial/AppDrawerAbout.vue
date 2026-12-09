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
      <v-list-item to="/oblyk">
        <template #prepend>
          <v-icon>
            {{ mdiTerrain }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.oblyk') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Indoor guidebook -->
      <v-list-item to="/about/indoor">
        <template #prepend>
          <v-icon>
            {{ mdiSourceBranch }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.indoor') }}
          <v-chip color="deep-purple-accent-4" class="ml-1 font-weight px-2" size="small" variant="flat">
            Pro
          </v-chip>
        </v-list-item-title>
      </v-list-item>

      <!-- About -->
      <v-list-item
        exact
        to="/about"
      >
        <template #prepend>
          <v-icon>
            {{ mdiInformationOutline }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.about') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Helps -->
      <v-list-item
        href="https://oblyk.github.io/app-user-doc"
        target="_blank"
      >
        <template #prepend>
          <v-icon>
            {{ mdiSchool }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.helps') }}
          <v-icon
            size="small"
            end
          >
            {{ mdiOpenInNew }}
          </v-icon>
        </v-list-item-title>
      </v-list-item>

      <!-- API and Developers -->
      <v-list-item
        v-if="false"
        to="/api-and-developers"
      >
        <template #prepend>
          <v-icon>
            {{ mdiCodeBrackets }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('common.pages.apiAndDevelopers.title') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Contact -->
      <v-list-item to="/contact">
        <template #prepend>
          <v-icon>
            {{ mdiEmail }}
          </v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.layout.appDrawer.contact') }}
        </v-list-item-title>
      </v-list-item>
    </v-list-group>

    <!-- Toolbox -->
    <app-drawer-tool />

    <!-- News -->
    <v-list-item to="/articles">
      <template #prepend>
        <v-icon>
          {{ mdiBullhornOutline }}
        </v-icon>
      </template>
      <v-list-item-title>
        {{ $t('components.layout.appDrawer.news') }}
      </v-list-item-title>
    </v-list-item>
  </v-list>
</template>

<script>
import {
  mdiBullhornOutline,
  mdiTerrain,
  mdiInformationOutline,
  mdiSchool,
  mdiCodeBrackets,
  mdiEmail,
  mdiOpenInNew,
  mdiSourceBranch
} from '@mdi/js'
import AppDrawerTool from '~/components/layouts/AppDrawerPartial/AppDrawerTool'

export default {
  name: 'AppDrawerAbout',
  components: { AppDrawerTool },

  setup () {
    return {
      mdiBullhornOutline,
      mdiTerrain,
      mdiInformationOutline,
      mdiSchool,
      mdiCodeBrackets,
      mdiEmail,
      mdiOpenInNew,
      mdiSourceBranch
    }
  }
}
</script>
