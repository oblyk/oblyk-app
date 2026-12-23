<template>
  <v-menu>
    <template #activator="{ props }">
      <v-btn
        variant="text"
        color="primary"
        v-bind="props"
      >
        <v-icon start>
          {{ mdiPlus }}
        </v-icon>
        {{ $t('actions.addGuideBook') }}
      </v-btn>
    </template>
    <v-list>
      <!-- Paper guide book -->
      <v-list-item
        link
        :to="`${crag.app_path}/add-on-guide-book`"
      >
        <template #prepend>
          <v-icon>{{ mdiBookOpenVariant }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.guideBookPaper.fullName') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Pdf guide book -->
      <v-list-item
        link
        :to="`${crag.app_path}/new-pdf-guide-book?redirect_to=${$route.fullPath}`"
      >
        <template #prepend>
          <v-icon>{{ mdiFilePdfBox }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.guideBookPdf.fullName') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Web guide book -->
      <v-list-item
        link
        :to="`${crag.app_path}/new-web-guide-book?redirect_to=${$route.fullPath}`"
      >
        <template #prepend>
          <v-icon>{{ mdiWeb }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.guideBookWeb.fullName') }}
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
import { mdiPlus, mdiBookOpenVariant, mdiFilePdfBox, mdiWeb } from '@mdi/js'

export default {
  name: 'AddGuideBookBtn',
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPlus,
      mdiBookOpenVariant,
      mdiFilePdfBox,
      mdiWeb
    }
  }
}
</script>
