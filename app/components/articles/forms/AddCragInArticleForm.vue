<template>
  <div>
    <crag-search-form
      :linkable-result="false"
      :callback="addCrag"
    />
    <overlay-form :overlay="submitOverlay" />
  </div>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import CragSearchForm from '@/components/crags/forms/CragSearchForm'
import OverlayForm from '@/components/forms/OverlayForm'
import OblykApi from '~/services/oblyk-api/OblykApi'

export default {
  name: 'AddCragInArticleForm',
  components: { OverlayForm, CragSearchForm },
  mixins: [FormHelpers],

  props: {
    article: {
      type: Object,
      required: true
    }
  },

  methods: {
    addCrag (crag) {
      this.submitOverlay = true

      new OblykApi(this.$axios, this.$auth)
        .post(
          `/articles/${this.article.id}/add_crag`,
          { article: { crag_id: crag.id } }
        )
        .then(() => {
          this.$backStack.leaveForm(this.article.app_path)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'article')
        })
        .finally(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
