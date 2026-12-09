<template>
  <div>
    <spinner v-if="loadingGymOpener" />

    <v-container v-if="!loadingGymOpener">
      <v-breadcrumbs :items="breadcrumbs" />
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('actions.edit') }}
            {{ gymOpener.name }}
          </h2>
          <gym-opener-form
            :gym="gym"
            :gym-opener="gymOpener"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { GymOpenerConcern } from '~/concerns/GymOpenerConcern'
import Spinner from '~/components/layouts/Spiner'
import GymOpenerForm from '~/components/gyms/forms/GymOpenerForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymOpenerForm, Spinner },
  mixins: [GymOpenerConcern],

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Modifier {name}'
      },
      en: {
        metaTitle: 'Edit {name}'
      }
    }
  },

  head () {
    return {
      title: this.$t('metaTitle', { name: this.gymOpener?.name })
    }
  },

  computed: {
    gym () {
      return this.gymOpener?.gym
    },

    breadcrumbs () {
      return [
        {
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: this.gym?.app_paths?.admin,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.openers'),
          to: `${this.gym?.app_paths?.admin}/openers`,
          exact: true
        },
        {
          title: this.gymOpener.name,
          to: `${this.gym?.app_paths?.admin}/openers/${this.gymOpener.id}`,
          exact: true
        }
      ]
    }
  }
}
</script>
