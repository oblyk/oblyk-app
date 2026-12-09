<template>
  <div>
    <spinner v-if="!gymAdministrator" />

    <v-container v-if="gymAdministrator">
      <v-breadcrumbs :items="breadcrumbs" />
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('actions.edit') }}
            "{{ gymAdministrator.user?.first_name || gymAdministrator.requested_email }}"
          </h2>
          <gym-administrator-form
            :gym="gymAdministrator.gym"
            :gym-administrator="gymAdministrator"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymAdministratorConcern, useGymAdministratorConcern } from '~/concerns/GymAdministratorConcern'
import Spinner from '~/components/layouts/Spiner'
import GymAdministratorForm from '~/components/gymAdministrators/forms/gymAdministratorForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymAdministratorForm, Spinner },
  mixins: [GymAdministratorConcern],

  setup () {
    return useGymAdministratorConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Modifier le system de cotation'
      },
      en: {
        metaTitle: 'Edit grade system'
      }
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
          title: this.gymAdministrator?.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: this.gymAdministrator?.gym?.app_paths?.admin,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.team'),
          to: `${this.gymAdministrator?.gym?.app_paths?.admin}/administrators`,
          exact: true
        },
        {
          title: this.gymAdministrator.user?.first_name || this.gymAdministrator.requested_email,
          exact: true
        },
        {
          title: this.$t('actions.edit'),
          to: `${this.gymAdministrator?.gym?.app_paths?.admin}/administrators/${this.gymAdministrator.id}/edit`,
          exact: true
        }
      ]
    }
  }
}
</script>
