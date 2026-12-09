<template>
  <v-form @submit.prevent="submit()">
    <v-text-field
      v-model="data.name"
      variant="outlined"
      required
      :label="$t('models.link.name')"
    />

    <v-text-field
      v-model="data.url"
      variant="outlined"
      required
      :label="$t('models.link.url')"
    />

    <v-textarea
      v-model="data.description"
      variant="outlined"
      required
      :label="$t('models.link.description')"
    />

    <close-form />
    <submit-form
      :overlay="submitOverlay"
      :submit-local-key="submitText()"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import SubmitForm from '@/components/forms/SubmitForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import CloseForm from '@/components/forms/CloseForm'

export default {
  name: 'LinkForm',
  components: { CloseForm, SubmitForm },
  mixins: [FormHelpers],
  props: {
    link: {
      type: Object,
      default: null
    }
  },

  data () {
    return {
      redirectTo: null,
      data: {
        id: (this.link || {}).id,
        name: (this.link || {}).name,
        url: (this.link || {}).url,
        description: (this.link || {}).description,
        linkable_type: (this.link || {}).linkable_type || this.$route.params.linkableType,
        linkable_id: (this.link || {}).linkable_id || this.$route.params.linkableId
      }
    }
  },

  mounted () {
    const urlParams = new URLSearchParams(window.location.search)
    this.redirectTo = urlParams.get('redirect_to')
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm()) ? new OblykApi(this.$axios, this.$auth).put(`/links/${this.data.id}`, { link: this.data }) : new OblykApi(this.$axios, this.$auth).post('/links', { link: this.data })

      promise
        .then(() => {
          this.$router.push(this.redirectTo)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'link')
        })
        .then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
