<template>
  <v-container style="max-width: 430px">
    <v-skeleton-loader
      v-if="publicationPending"
      type="article"
    />
    <publication-card
      v-else
      :publication="publication"
      embed
    />
  </v-container>
</template>

<script>
import { useApiResource } from '~/composables/useApiResource'
import PublicationCard from '~/components/publications/PublicationCard'

definePageMeta({ layout: 'blank' })

export default {
  components: { PublicationCard },

  setup () {
    const { publication, publicationPending, publicationError, refreshPublication } = useApiResource('publication', params => `/publications/${params.publicationId}`, { notFoundError: true })
    return { publication, publicationPending, publicationError, refreshPublication }
  }
}
</script>
