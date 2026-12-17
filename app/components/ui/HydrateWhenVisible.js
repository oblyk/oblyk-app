// Lazy hydration of a template block. Nuxt lazy hydration only applies to a component: this one only renders
// its content (no extra element, so v-row / v-col are not broken), and the page loads it with
//   const HydrateWhenVisible = defineLazyHydrationComponent('visible', () => import('~/components/ui/HydrateWhenVisible'))
//   <hydrate-when-visible hydrate-on-visible> … </hydrate-when-visible>
// The content is server-rendered; it only becomes interactive once visible on screen.
export default {
  name: 'HydrateWhenVisible',
  setup (_props, { slots }) {
    return () => slots.default?.()
  }
}
