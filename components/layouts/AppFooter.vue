<template>
  <v-footer padless class="mt-15">
    <!-- Hydratation différée native de Nuxt (remplace <lazy-hydrate when-visible>) -->
    <footer-lazy hydrate-on-visible />
  </v-footer>
</template>

<script>
const FooterLazy = defineLazyHydrationComponent('visible', () => import('~/components/layouts/partial/FooterLazy'))

export default {
  name: 'AppFooter',
  components: {
    FooterLazy
  }
}
</script>
