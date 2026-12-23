<template>
  <v-footer class="mt-15">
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
