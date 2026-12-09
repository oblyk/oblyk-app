<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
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
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymLabelTemplateForm from '~/components/gymLabelTemplates/forms/GymLabelTemplateForm'
import OblykApi from '~/services/oblyk-api/OblykApi'
import IndoorSubscriptionLockAlert from '~/components/indoorSubscription/IndoorSubscriptionLockAlert.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { IndoorSubscriptionLockAlert, GymLabelTemplateForm },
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
      title: this.$t('metaTitle')
    }
  },

  computed: {
    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.labelTemplate'),
          to: `${this.gym?.app_paths?.admin}/label-templates`,
          exact: true
        },
        {
          title: this.$t('actions.new'),
          to: `${this.gym?.app_paths?.admin}/label-templates/new`,
          exact: true
        }
      ]
    }
  },

  mounted () {
    this.getModel()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: "Créer un modèle d'étiquette"
      },
      en: {
        metaTitle: 'Create label template'
      }
    }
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
