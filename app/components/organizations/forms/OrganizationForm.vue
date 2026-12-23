<template>
  <v-form @submit.prevent="submit()">
    <p class="mb-4">
      <small class="text-disabled">
        {{ $t('common.requiredFields') }}
      </small>
    </p>
    <v-text-field
      v-model="data.name"
      variant="outlined"
      required
      :label="`${$t('models.organization.name')} *`"
    />

    <usage-type-input v-model="data.api_usage_type" />

    <v-text-field
      v-model="data.address"
      variant="outlined"
      required
      :label="$t('models.organization.address')"
    />

    <v-row>
      <v-col cols="4">
        <v-text-field
          v-model="data.zipcode"
          variant="outlined"
          :label="$t('models.organization.zipcode')"
        />
      </v-col>
      <v-col cols="8">
        <v-text-field
          v-model="data.city"
          variant="outlined"
          :label="$t('models.organization.city')"
        />
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="data.email"
          variant="outlined"
          :label="`${$t('models.organization.email')} *`"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="data.phone"
          variant="outlined"
          :label="$t('models.organization.phone')"
        />
      </v-col>
    </v-row>

    <v-text-field
      v-model="data.website"
      variant="outlined"
      :label="$t('models.organization.website')"
    />

    <v-text-field
      v-model="data.company_registration_number"
      variant="outlined"
      required
      :label="$t('models.organization.company_registration_number')"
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
import UsageTypeInput from '@/components/forms/UsageTypeInput'

export default {
  name: 'OrganizationForm',
  components: { UsageTypeInput, CloseForm, SubmitForm },
  mixins: [FormHelpers],
  props: {
    organization: {
      type: Object,
      default: null
    }
  },

  data () {
    return {
      data: {
        id: (this.organization || {}).id,
        name: (this.organization || {}).name,
        address: (this.organization || {}).address,
        api_usage_type: (this.organization || {}).api_usage_type,
        zipcode: (this.organization || {}).zipcode,
        city: (this.organization || {}).city,
        email: (this.organization || {}).email,
        phone: (this.organization || {}).phone,
        website: (this.organization || {}).website,
        company_registration_number: (this.organization || {}).company_registration_number
      }
    }
  },

  methods: {
    submit () {
      this.submitOverlay = true
      const promise = (this.isEditingForm()) ? new OblykApi(this.$axios, this.$auth).put(`/organizations/${this.data.id}`, { organization: this.data }) : new OblykApi(this.$axios, this.$auth).post('/organizations', { organization: this.data })

      promise
        .then((resp) => {
          const organization = resp.data
          this.$router.push(organization.app_path)
          this.$auth.fetchUser()
        })
        .catch((err) => {
          this.$bus.emit('alertFromApiError', err, 'organization')
        }).then(() => {
          this.submitOverlay = false
        })
    }
  }
}
</script>
