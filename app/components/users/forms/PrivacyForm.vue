<template>
  <v-form @submit.prevent="submit()">
    <v-checkbox
      v-model="data.public_profile"
      hide-details
      class="mb-2"
      :label="$t('models.user.public_profile')"
    />
    <p v-if="data.public_profile" class="text-disabled mb-4" v-html="$t('components.user.public_explain.profile')" />
    <p v-if="!data.public_profile" class="text-disabled mb-4" v-html="$t('components.user.private_explain.profile')" />

    <v-checkbox
      v-model="data.public_outdoor_ascents"
      class="mt-10 mb-2"
      hide-details
      :label="$t('models.user.public_outdoor_ascents')"
    />
    <p v-if="data.public_outdoor_ascents" class="text-disabled mb-4" v-html="$t('components.user.public_explain.outdoor_ascents')" />
    <p v-if="!data.public_outdoor_ascents" class="text-disabled mb-4" v-html="$t('components.user.private_explain.outdoor_ascents')" />

    <v-checkbox
      v-model="data.public_indoor_ascents"
      class="mt-10 mb-2"
      hide-details
      :label="$t('models.user.public_indoor_ascents')"
    />
    <p v-if="data.public_indoor_ascents" class="text-disabled mb-4" v-html="$t('components.user.public_explain.indoor_ascents')" />
    <p v-if="!data.public_indoor_ascents" class="text-disabled mb-4" v-html="$t('components.user.private_explain.indoor_ascents')" />

    <submit-form
      class="mt-10"
      :go-back-btn="false"
      :overlay="submitOverlay"
      submit-local-key="actions.save"
    />
  </v-form>
</template>

<script>
import { FormHelpers } from '@/mixins/FormHelpers'
import OblykApi from '~/services/oblyk-api/OblykApi'
import SubmitForm from '@/components/forms/SubmitForm'

export default {
  name: 'UserPrivacyForm',
  components: { SubmitForm },
  mixins: [FormHelpers],
  props: {
    user: {
      type: Object,
      default: null
    },
    redirectTo: {
      type: String,
      default: '/'
    }
  },

  data () {
    return {
      data: {
        public_profile: (this.user || {}).public_profile,
        public_outdoor_ascents: (this.user || {}).public_outdoor_ascents,
        public_indoor_ascents: (this.user || {}).public_indoor_ascents
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true

      new OblykApi(this.$axios, this.$auth)
        .put('/current_users', {
          user: this.data
        })
        .then(() => {
          this.$router.push(this.redirectTo)
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'user')
        })
        .finally(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
