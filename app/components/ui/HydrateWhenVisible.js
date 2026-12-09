// Remplace <lazy-hydrate when-visible> (vue-lazy-hydration, Nuxt 2) autour d'un bloc de template.
// L'hydratation différée native de Nuxt ne s'applique qu'à un composant : celui-ci ne fait que rendre son
// contenu (sans élément en plus, pour ne pas casser les v-row / v-col), et la page le charge avec
//   const HydrateWhenVisible = defineLazyHydrationComponent('visible', () => import('~/components/ui/HydrateWhenVisible'))
//   <hydrate-when-visible hydrate-on-visible> … </hydrate-when-visible>
// Le contenu est rendu côté serveur ; il ne devient interactif qu'une fois visible à l'écran.
export default {
  name: 'HydrateWhenVisible',
  setup (_props, { slots }) {
    return () => slots.default?.()
  }
}
