<template>
  <v-container>
    <v-skeleton-loader
      v-if="!crag"
      type="article"
    />
    <div v-else>
      <v-skeleton-loader
        v-if="loadingPublication"
        type="article"
      />

      <publication-form
        v-if="publication"
        publishable-type="Crag"
        :publishable="crag"
        :publication="publication"
      />
    </div>
  </v-container>
</template>

<script>
import PublicationForm from '~/components/publications/forms/PublicationForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

definePageMeta({ scrollToTop: true })

export default {
  components: { PublicationForm },

  props: {
    crag: {
      type: Object,
      required: true
    }
  },

  data () {
    return {
      loadingPublication: false,
      publication: null
    }
  },

  head () {
    return {
      title: this.$t('meta.crags.crag.publications.publication.edit.title')
    }
  },

  mounted () {
    this.getPublication()
  },

  methods: {
    getPublication () {
      this.loadingPublication = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/publications/${this.$route.params.publicationId}`)
        .then((resp) => {
          this.publication = resp.data
        })
        .finally(() => {
          this.loadingPublication = false
        })
    }
  }
}
</script>
