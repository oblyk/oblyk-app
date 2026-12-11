<template>
  <div>
    <guide-list :crag="crag" />
    <client-only>
      <div
        v-if="$auth.loggedIn"
        class="mt-3"
      >
        <add-guide-book-btn :crag="crag" />
      </div>
    </client-only>
  </div>
</template>

<script>
import AddGuideBookBtn from '@/components/crags/forms/AddGuideBookBtn'
import GuideList from '@/components/crags/GuideList'
import { AppEnv } from '~/services/app-env/AppEnv'
import { mapStores } from 'pinia'
import { useOblykEnvironmentStore } from '~/stores/oblykEnvironment'

definePageMeta({ scrollToTop: true })

export default {
  name: 'CragGuideBooksView',
  components: { GuideList, AddGuideBookBtn },
  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      cragGuidesMetaTitle: this.$t('meta.crags.crag.guideBooks.title', {
        name: (this.crag || {}).name,
        region: (this.crag || {}).region
      }),
      cragGuidesMetaDescription: this.$t('meta.crags.crag.guideBooks.description', {
        name: (this.crag || {}).name,
        region: (this.crag || {}).region,
        city: (this.crag || {}).city
      })
    }
  },

  computed: {
    ...mapStores(useOblykEnvironmentStore)
  },

  created () {
    this.oblykEnvironmentStore.pushHubs({ hub: this.crag.app_path, page: this.$route.path })
  },

  head () {
    return {
      titleTemplate: this.cragGuidesMetaTitle,
      meta: [
        {
          hid: 'og:title',
          property: 'og:title',
          content: this.cragGuidesMetaTitle
        },
        {
          hid: 'description',
          name: 'description',
          content: this.cragGuidesMetaDescription
        },
        {
          hid: 'og:description',
          property: 'og:description',
          content: this.cragGuidesMetaDescription
        },
        {
          hid: 'og:url',
          property: 'og:url',
          content: `${AppEnv.appUrl}${this.crag.app_path}/guide-books`
        }
      ]
    }
  }
}
</script>
