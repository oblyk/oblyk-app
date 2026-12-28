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
  name: 'AddCragInGuideBookForm',
  components: { OverlayForm, CragSearchForm },
  mixins: [FormHelpers],

  props: {
    guideBookPaper: {
      type: Object,
      required: true
    }
  },

  methods: {
    addCrag (crag) {
      this.submitOverlay = true

      new OblykApi(this.$axios, this.$auth)
        .post(`/public/guide_book_papers/${this.guideBookPaper.id}/add_crag`, {
          guide_book_paper: {
            crag_id: crag.id
          }
        })
        .then(() => {
          this.$backStack.leaveForm(`${this.guideBookPaper.app_path}/crags`)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'guideBookPaper')
        })
        .finally(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
