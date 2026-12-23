<template>
  <div>
    <h4 class="mb-2">
      {{ $t('components.otherFeatures.title') }}
    </h4>
    <v-row>
      <v-col v-if="noThisFeature !== '/guide-books/features'">
        <v-sheet class="rounded-sm" border>
          <v-list-item
            link
            prepend-gap="15"
            lines="two"
            to="/guide-books/features"
          >
            <template #prepend>
              <v-icon size="large" color="primary">
                {{ mdiBookshelf }}
              </v-icon>
            </template>
              <v-list-item-title>
                {{ $t('components.otherFeatures.links.guide.title') }}
              </v-list-item-title>
              <v-list-item-subtitle>
                {{ $t('components.otherFeatures.links.guide.subtitle') }}
              </v-list-item-subtitle>
          </v-list-item>
        </v-sheet>
      </v-col>
      <v-col v-if="noThisFeature !== '/about/partner-search'">
        <v-sheet class="rounded-sm" border>
          <v-list-item
            link
            prepend-gap="15"
            lines="two"
            to="/about/partner-search"
          >
            <template #prepend>
              <v-icon size="large">
                {{ mdiAccountGroupOutline }}
              </v-icon>
            </template>
              <v-list-item-title>
                {{ $t('components.otherFeatures.links.partner.title') }}
              </v-list-item-title>
              <v-list-item-subtitle>
                {{ $t('components.otherFeatures.links.partner.subtitle') }}
              </v-list-item-subtitle>
          </v-list-item>
        </v-sheet>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mdiBookshelf, mdiAccountGroupOutline } from '@mdi/js'

export default {
  name: 'OtherFeatures',
  props: {
    noThisFeature: {
      type: String,
      required: true
    }
  },

  setup () {
    return {
      mdiBookshelf,
      mdiAccountGroupOutline
    }
  }
}
</script>
