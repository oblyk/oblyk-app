<!-- Error page: rendered outside pages, so it is wrapped in the default layout.
     Nuxt clears the error on the next navigation. -->
<template>
  <nuxt-layout>
    <v-container class="common-page-container">
      <h1 v-if="error.statusCode === 404" class="text-center mt-16 pt-16 mb-16 pb-16">
        {{ $t('components.layout.errors.404.title') }}
      </h1>
      <div v-else-if="error.statusCode === 503" class="text-center mt-16 pt-16 mb-16 pb-16">
        <h1 class="mb-4">
          {{ $t('components.layout.errors.503.title') }}
        </h1>
        <p class="mb-6">
          {{ $t('components.layout.errors.503.explain') }}
        </p>
        <v-btn color="primary" variant="flat" @click="retry()">
          {{ $t('components.layout.errors.503.retry') }}
        </v-btn>
      </div>
      <h1 v-else class="text-center mt-16 pt-16 mb-16 pb-16">
        {{ $t('components.layout.errors.500.title') }}
      </h1>
    </v-container>
    <app-footer />
  </nuxt-layout>
</template>

<script>
import { ThemeColorMixin } from '~/mixins/ThemeColorMixin'
import AppFooter from '@/components/layouts/AppFooter'

export default {
  components: { AppFooter },
  mixins: [ThemeColorMixin],
  props: {
    error: {
      type: Object,
      required: true
    }
  },

  head () {
    return {
      // This page replaces app.vue, which sets the lang attribute everywhere else
      htmlAttrs: { lang: this.$i18n.locale },
      title: this.$t('meta.error.title'),
      meta: [
        { name: 'description', content: this.$t('meta.error.description') },
        { property: 'og:title', content: this.$t('meta.error.title') },
        { property: 'og:description', content: this.$t('meta.error.description') }
      ]
    }
  },

  methods: {
    retry () {
      window.location.reload()
    }
  }
}
</script>
