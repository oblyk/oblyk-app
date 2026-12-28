<template>
  <div>
    <page-header :title="$t('meta.gyms.gym.admins.labelTemplates.new.title')" />
    <v-container v-if="gym">
      <p
        v-if="loadingModel"
        class="text-center my-4 text-disabled"
      >
        {{ $t('common.loading') }}
      </p>
      <div v-else>
        <indoor-subscription-lock-alert
          v-if="gym.plan === 'free'"
          feature="labelTemplate"
          :gym="gym"
        />
        <gym-label-template-form
          v-else
          :gym="gym"
          :gym-label-template="gymLabelTemplate"
          submit-methode="post"
        />
      </div>
    </v-container>
  </div>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import PageHeader from '~/components/layouts/PageHeader'
import GymLabelTemplateForm from '~/components/gymLabelTemplates/forms/GymLabelTemplateForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader, IndoorSubscriptionLockAlert, GymLabelTemplateForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  data () {
    return {
      loadingModel: true,
      gymLabelTemplate: null
    }
  },

  head () {
    return {
      title: this.$t('meta.gyms.gym.admins.labelTemplates.new.title')
    }
  },

  mounted () {
    this.getModel()
  },

  methods: {
    getModel () {
      this.loadingModel = true
      new OblykApi(this.$axios, this.$auth)
        .get(`/gyms/${this.$route.params.gymId}/gym_label_templates/model`)
        .then((resp) => {
          this.gymLabelTemplate = resp.data
        })
        .finally(() => {
          this.loadingModel = false
        })
    }
  }
}
</script>
