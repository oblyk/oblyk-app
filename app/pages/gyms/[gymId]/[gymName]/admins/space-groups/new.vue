<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h3 class="mb-3 mt-2">
          {{ $t('actions.createGroup') }}
        </h3>
        <gym-space-group-form
          :gym="gym"
          submit-methode="post"
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import GymSpaceGroupForm from '~/components/gymSpaceGroups/forms/GymSpaceGroupForm.vue'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { GymSpaceGroupForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Créer un group'
      },
      en: {
        metaTitle: 'Create group'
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
          title: this.gym?.name,
          disabled: true
        },
        {
          title: this.$t('components.gymAdmin.home'),
          to: `${this.gym?.app_paths?.admin}`,
          exact: true
        },
        {
          title: this.$t('components.gymAdmin.spaceGroups'),
          exact: true
        },
        {
          title: this.$t('actions.new'),
          exact: true
        }
      ]
    }
  }
}
</script>
