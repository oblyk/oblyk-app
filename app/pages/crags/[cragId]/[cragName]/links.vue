<template>
  <link-list
    v-if="crag"
    :linkable-id="crag.id"
    linkable-type="Crag"
  />
</template>

<script>
import LinkList from '@/components/links/LinkList'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ scrollToTop: true })

export default {
  name: 'CragLinkView',
  components: { LinkList },
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      cragLinksMetaTitle: this.$t('meta.crags.crag.links.title', {
        name: this.crag?.name,
        region: this.crag?.region
      }),
      cragLinksMetaDescription: this.$t('meta.crags.crag.links.description', {
        name: this.crag?.name,
        region: this.crag?.region,
        city: this.crag?.city
      })
    }
  },

  head () {
    return {
      titleTemplate: this.cragLinksMetaTitle,
      meta: [
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.cragLinksMetaTitle
        },
        {
          hid: 'description',
          name: 'description',
          content: this.cragLinksMetaDescription
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.cragLinksMetaDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.crag.app_path}/links`
        }
      ]
    }
  }
}
</script>
