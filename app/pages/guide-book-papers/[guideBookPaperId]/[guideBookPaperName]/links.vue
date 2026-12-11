<template>
  <v-row>
    <v-col>
      <link-list :linkable-id="guideBookPaper.id" linkable-type="GuideBookPaper" />
    </v-col>
  </v-row>
</template>

<script>
import LinkList from '@/components/links/LinkList'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  name: 'GuideBookPaperLinkView',
  components: { LinkList },
  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      guideBookPaperMetaTitle: this.$t('meta.guideBookPapers.guideBookPaper.links.title', {
        name: this.guideBookPaper?.name
      }),
      guideBookPaperMetaDescription: this.$t('meta.guideBookPapers.guideBookPaper.links.description', {
        name: this.guideBookPaper?.name
      })
    }
  },

  head () {
    return {
      title: this.guideBookPaperMetaTitle,
      meta: [
        {
          hid: 'description',
          name: 'description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.guideBookPaperMetaTitle
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.guideBookPaperMetaDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.guideBookPaper.app_path}/links`
        }
      ]
    }
  }
}
</script>
