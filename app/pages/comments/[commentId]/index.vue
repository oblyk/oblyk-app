<template>
  <div>
    <page-header
      :title="$t('meta.comments.comment.title')"
      :back-to="comment?.commentable?.app_path"
    />
    <v-container class="common-page-container">
      <v-sheet class="rounded pa-4">
        <v-skeleton-loader
          v-if="loadingComment"
          type="paragraph"
        />
        <div v-else>
          <p class="text-decoration-underline mb-1">
            {{ $t('components.comment.on') }}
          </p>
          <crag-small-card
            v-if="comment.commentable_type === 'Crag'"
            :crag="comment.commentable"
            small
            bordered
          />
          <crag-sector-small-card
            v-if="comment.commentable_type === 'CragSector'"
            :crag-sector="comment.commentable"
          />
          <crag-route-small-card
            v-if="comment.commentable_type === 'CragRoute'"
            :crag-route="comment.commentable"
          />
          <article-card
            v-if="comment.commentable_type === 'Article'"
            :article="comment.commentable"
          />
          <guide-book-paper-small-card
            v-if="comment.commentable_type === 'GuideBookPaper'"
            :guide-book-paper="comment.commentable"
          />
          <area-small-card
            v-if="comment.commentable_type === 'Area'"
            :area="comment.commentable"
          />
          <gym-small-card
            v-if="comment.commentable_type === 'Gym'"
            :gym="comment.commentable"
          />
          <gym-route-list-item
            v-if="comment.commentable_type === 'GymRoute' || (comment.commentable_type === 'Ascent' && comment.commentable.gym_route_id !== null)"
            :gym-route="comment.commentable"
            :relative-path="false"
          />
          <publication-card
            v-if="comment.commentable_type === 'Publication'"
            :publication="comment.commentable"
            bordered
          />
          <comment-card
            v-if="comment.commentable_type === 'Comment'"
            :comment="comment.commentable"
          />
          <comment-card
            class="mt-4"
            :comment="comment"
          />
        </div>
      </v-sheet>
    </v-container>
  </div>
</template>

<script>
import { CommentConcern } from '~/concerns/CommentConcern'
import PageHeader from '~/components/layouts/PageHeader'
import CommentCard from '~/components/comments/CommentCard'
const PublicationCard = defineAsyncComponent(() => import('~/components/publications/PublicationCard'))
const GymRouteListItem = defineAsyncComponent(() => import('~/components/gymRoutes/GymRouteListItem'))
const GymSmallCard = defineAsyncComponent(() => import('~/components/gyms/GymSmallCard'))
const AreaSmallCard = defineAsyncComponent(() => import('~/components/areas/AreaSmallCard'))
const GuideBookPaperSmallCard = defineAsyncComponent(() => import('~/components/guideBookPapers/GuideBookPaperSmallCard'))
const CragRouteSmallCard = defineAsyncComponent(() => import('~/components/cragRoutes/CragRouteSmallCard'))
const CragSectorSmallCard = defineAsyncComponent(() => import('~/components/cragSectors/CragSectorSmallCard'))
const ArticleCard = defineAsyncComponent(() => import('~/components/articles/ArticleCard'))
const CragSmallCard = defineAsyncComponent(() => import('~/components/crags/CragSmallCard'))

export default {
  components: {
    PageHeader,
    CommentCard,
    PublicationCard,
    GymRouteListItem,
    GymSmallCard,
    AreaSmallCard,
    GuideBookPaperSmallCard,
    CragRouteSmallCard,
    CragSectorSmallCard,
    ArticleCard,
    CragSmallCard
  },
  mixins: [CommentConcern],

  head () {
    return {
      title: this.$t('meta.comments.comment.title')
    }
  }
}
</script>
