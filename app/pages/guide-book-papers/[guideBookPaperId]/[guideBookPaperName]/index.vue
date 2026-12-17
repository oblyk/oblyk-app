<template>
  <div v-if="guideBookPaper">
    <guide-book-paper-head :guide-book-paper="guideBookPaper" />
    <v-card
      rounded
      class="my-4"
    >
      <v-card-title class="text-title-large font-weight-regular">
        <v-icon start size="small">
          {{ mdiTerrain }}
        </v-icon>
        {{ $t('components.guideBookPaper.cragsTitle', { name: guideBookPaper.name }) }}
      </v-card-title>
      <v-skeleton-loader
        v-if="crags === null"
        type="text, text, text"
      />
      <guide-book-paper-crags
        v-if="crags"
        :crags-data="crags"
        :guide-book-paper="guideBookPaper"
      />
    </v-card>

    <!-- Articles -->
    <guide-book-paper-articles
      v-if="guideBookPaper.articles_count > 0"
      :guide-book-paper="guideBookPaper"
      class="mb-4"
    />

    <v-card>
      <v-card-title class="text-title-large font-weight-regular">
        <v-icon start size="small">
          {{ mdiComment }}
        </v-icon>
        {{ $t('components.comment.climbersComments') }}
      </v-card-title>
      <v-card-text>
        <comment-list
          :commentable-id="guideBookPaper.id"
          commentable-type="GuideBookPaper"
        />
      </v-card-text>
    </v-card>

    <version-information
      class="mt-4"
      :object="guideBookPaper"
      object-type="guideBookPaper"
    />
  </div>
</template>

<script>
import { useApiResource } from '~/composables/useApiResource'
import { mdiComment, mdiTerrain } from '@mdi/js'
import GuideBookPaperArticles from '@/components/guideBookPapers/GuideBookPaperArticles'
import CommentList from '~/components/comments/CommentList'
import VersionInformation from '~/components/ui/VersionInformation'
import GuideBookPaperCrags from '~/components/guideBookPapers/GuideBookPaperCrags'
import GuideBookPaperHead from '~/components/guideBookPapers/layouts/GuideBookPaperHead'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

export default {
  components: {
    GuideBookPaperHead,
    GuideBookPaperCrags,
    VersionInformation,
    CommentList,
    GuideBookPaperArticles
  },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  setup () {
    const { crags, cragsPending, cragsError, refreshCrags } = useApiResource('crags', params => `/public/guide_book_papers/${params.guideBookPaperId}/crags_figures`)
    return {
      crags, cragsPending, cragsError, refreshCrags,
      mdiComment,
      mdiTerrain
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.guideBookPaper.app_path, page: this.$route.path })
  }
}
</script>
