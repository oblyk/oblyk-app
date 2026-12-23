<template>
  <div>
    <div class="d-flex">
      <h2 class="mb-3">
        <v-icon start>
          {{ mdiFountainPenTip }}
        </v-icon>
        {{ $t('components.article.aboutAuthor') }}
      </h2>
      <div
        v-if="$auth.loggedIn && $auth.user.id === article.author.user_id"
        class="ml-auto"
      >
        <v-btn
          :to="`${article.author.app_path}/edit?redirect_to=${$route.fullPath}`"
          icon
          variant="text"
        >
          <v-icon size="small">
            {{ mdiPencil }}
          </v-icon>
        </v-btn>
        <v-btn
          :to="`${article.author.app_path}/cover?redirect_to=${$route.fullPath}`"
          icon
          variant="text"
        >
          <v-icon size="small">
            {{ mdiImageEdit }}
          </v-icon>
        </v-btn>
      </div>
    </div>

    <!-- About card -->
    <v-card flat>
      <v-avatar
        class="float-right ml-5"
        rounded
        size="115"
        color="grey"
      >
        <v-img
          :alt="article.author.name"
          :src="imageVariant(article.author.attachments.cover, { fit: 'crop', width: 200, height: 200 })"
          cover
        />
      </v-avatar>
      <div class="px-3 py-3">
        <markdown-text
          v-if="article.author.description"
          :text="article.author.description"
        />
      </div>
      <div class="clear-both" />
    </v-card>
  </div>
</template>

<script>
import { mdiPencil, mdiImageEdit, mdiFountainPenTip } from '@mdi/js'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
const MarkdownText = defineAsyncComponent(() => import('@/components/ui/MarkdownText'))

export default {
  name: 'AboutAuthorCard',
  components: { MarkdownText },
  mixins: [ImageVariantHelpers],
  props: {
    article: {
      type: Object,
      required: true
    }
  },

  setup () {
    return {
      mdiPencil,
      mdiImageEdit,
      mdiFountainPenTip
    }
  }
}
</script>
