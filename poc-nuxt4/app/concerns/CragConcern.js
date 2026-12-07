// Port Nuxt 4 de concerns/CragConcern.js : modèle à suivre pour les autres concerns.
//
// Une option `setup` n'est pas fusionnée depuis un mixin (Vue 3) : le chargement passe donc dans un composable,
// appelé par la page dans son setup(). Le reste (computed, head(), messages i18n) reste un mixin, inchangé.
//
//   export default {
//     mixins: [CragConcern],
//     setup () { return useCragConcern() }
//   }
//
// Correspondances avec fetch() de Nuxt 2 :
//   - this.crag                → `crag` (ref renvoyée par setup, lue `this.crag` comme avant) ;
//   - $fetchState.pending      → `cragPending` (un nom commençant par $ n'est pas exposé par setup) ;
//   - this.$fetch()            → `refreshCrag()`.
// `lazy: true` garde le comportement de Nuxt 2 : la navigation côté client n'attend pas l'API (squelette
// affiché), le rendu serveur l'attend (page complète pour le SEO).
import OblykApi from '~/services/oblyk-api/OblykApi'
import { ImageVariantHelpers } from '~/mixins/ImageVariantHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

export function useCragConcern () {
  const route = useRoute()
  const { $axios, $auth } = useNuxtApp()

  const { data: crag, pending: cragPending, error: cragError, refresh: refreshCrag } = useAsyncData(
    // Clé réactive : un changement de falaise relance la requête
    () => `crag-${route.params.cragId}`,
    () => new OblykApi($axios, $auth)
      .get(`/public/crags/${route.params.cragId}`)
      .then(resp => resp.data),
    { lazy: true, default: () => null }
  )

  return { crag, cragPending, cragError, refreshCrag }
}

export const CragConcern = {
  mixins: [ImageVariantHelpers],

  computed: {
    cragMetaTitle () {
      return this.$t('metaTitle', { name: this.crag?.name, region: this.crag?.region })
    },
    cragMetaDescription () {
      return this.$t('metaDescription', { name: this.crag?.name, region: this.crag?.region, city: this.crag?.city })
    },
    cragMetaImage () {
      if (this.crag && this.crag.attachments.cover.attached) {
        return this.imageVariant(this.crag.attachments.cover, { fit: 'scale-down', width: 1920, height: 1920 })
      } else {
        return `${AppEnv.appUrl}/images/oblyk-og-image.jpg`
      }
    },
    cragMetaUrl () {
      return `${AppEnv.appUrl}${this.crag?.app_path}`
    }
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: '{name}, escalade en {region}',
        metaDescription: "{name} : site d'escalade à {city} en {region}. Détail des voies, localisation, topos, photos, etc."
      },
      en: {
        metaTitle: '{name}, climb in {region}',
        metaDescription: '{name} : climbing crag in {city} in {region}. Details of the routes, location, guide books, photos, etc.'
      }
    }
  },

  head () {
    return {
      title: this.cragMetaTitle,
      meta: [
        { hid: 'description', name: 'description', content: this.cragMetaDescription },
        { hid: 'og:title', property: 'og:title', content: this.cragMetaTitle },
        { hid: 'og:description', property: 'og:description', content: this.cragMetaDescription },
        { hid: 'og:image', property: 'og:image', content: this.cragMetaImage },
        { hid: 'og:url', property: 'og:url', content: this.cragMetaUrl }
      ],
      link: [
        { rel: 'preload', href: this.cragMetaImage, as: 'image' }
      ]
    }
  }
}
