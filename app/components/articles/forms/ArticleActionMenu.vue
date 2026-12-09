<template>
  <v-menu>
    <template #activator="{ props }">
      <v-btn
        icon
        variant="text"
        v-bind="props"
      >
        <v-icon size="small">
          {{ mdiCog }}
        </v-icon>
      </v-btn>
    </template>
    <v-list>
      <!-- Edit article -->
      <v-list-item
        :to="`${article.app_path}/edit`"
      >
        <template #prepend>
          <v-icon>{{ mdiPencil }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.article.edit') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Add crag -->
      <v-list-item
        :to="`${article.app_path}/add-crags`"
      >
        <template #prepend>
          <v-icon>{{ mdiTerrain }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('actions.addCrag') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Add guide book -->
      <v-list-item
        :to="`${article.app_path}/add-guide-books`"
      >
        <template #prepend>
          <v-icon>{{ mdiBookOpenVariant }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('actions.addGuideBook') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Article photos list -->
      <v-list-item
        :to="`${article.app_path}/photos`"
      >
        <template #prepend>
          <v-icon>{{ mdiImageMultiple }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('components.photo.photos') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Change article cover -->
      <v-list-item
        :to="`${article.app_path}/cover`"
      >
        <template #prepend>
          <v-icon>{{ mdiPanorama }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('actions.changeCover') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Publish article -->
      <v-list-item
        v-if="!article.published"
        @click="publishArticle()"
      >
        <template #prepend>
          <v-icon>{{ mdiEye }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('actions.publish') }}
        </v-list-item-title>
      </v-list-item>

      <!-- Un publish article -->
      <v-list-item
        v-if="article.published"
        @click="unPublishArticle()"
      >
        <template #prepend>
          <v-icon>{{ mdiEyeOff }}</v-icon>
        </template>
        <v-list-item-title>
          {{ $t('actions.unPublish') }}
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
import { mdiCog, mdiPencil, mdiTerrain, mdiBookOpenVariant, mdiImageMultiple, mdiPanorama, mdiEye, mdiEyeOff } from '@mdi/js'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'ArticleActionMenu',
  props: {
    article: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiCog,
      mdiPencil,
      mdiTerrain,
      mdiBookOpenVariant,
      mdiImageMultiple,
      mdiPanorama,
      mdiEye,
      mdiEyeOff
    }
  },

  methods: {
    publishArticle () {
      new OblykApi(this.$axios, this.$auth).put(`/articles/${this.article.id}/publish`)
    },

    unPublishArticle () {
      new OblykApi(this.$axios, this.$auth).put(`/articles/${this.article.id}/un_publish`)
    }
  }
}
</script>
