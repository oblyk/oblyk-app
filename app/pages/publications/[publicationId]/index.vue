<template>
  <div>
    <page-header
      :title="$t('meta.publications.publication.title')"
    />
    <v-container style="max-width: 430px">
      <v-skeleton-loader
        v-if="publicationPending"
        type="article"
      />
      <publication-card
        v-else
        :publication="publication"
      />
    </v-container>
  </div>
</template>

<script>
import { useApiResource } from '~/composables/useApiResource'
import PageHeader from '~/components/layouts/PageHeader'
import PublicationCard from '~/components/publications/PublicationCard'

export default {
  components: { PageHeader, PublicationCard },

  setup () {
    const { publication, publicationPending, publicationError, refreshPublication } = useApiResource('publication', params => `/publications/${params.publicationId}`, { notFoundError: true })
    return { publication, publicationPending, publicationError, refreshPublication }
  },

  head () {
    return {
      title: this.$t('meta.publications.publication.title')
    }
  }
}
</script>
