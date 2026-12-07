<template>
  <section class="text--disabled text-right">
    {{ $t('common.at') }} {{ humanizeDate(article.published_at) }}<br>
    <span v-if="showViewCounter">
      {{ $t('components.article.readXTimes', { count: views }, views) }}
    </span>
    <br v-if="showViewCounter">
    <span v-if="comments > 0">
      {{ $t('components.article.comments', { count: comments }, comments) }}
    </span>
  </section>
</template>

<script>
import { DateHelpers } from '@/mixins/DateHelpers'

export default {
  name: 'ArticleFooter',
  mixins: [DateHelpers],
  props: {
    article: {
      type: Object,
      required: true
    },
    showViewCounter: {
      type: Boolean,
      default: false
    }
  },

  data () {
    return {
      views: this.article.views || 0,
      comments: this.article.comments_count || 0
    }
  }
}
</script>
