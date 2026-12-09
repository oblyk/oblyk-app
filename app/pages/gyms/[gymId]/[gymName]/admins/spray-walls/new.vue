<template>
  <v-container v-if="gym">
    <v-breadcrumbs :items="breadcrumbs" />
    <spray-wall-form
      :gym="gym"
      submit-methode="post"
      style="max-width: 600px"
      class="mx-auto"
    />
  </v-container>
</template>

<script>
import { GymFetchConcern, useGymFetchConcern } from '~/concerns/GymFetchConcern'
import SprayWallForm from '~/components/sprayWalls/forms/SprayWallForm'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { SprayWallForm },
  mixins: [GymFetchConcern],

  setup () {
    return useGymFetchConcern()
  },

  i18n: {
    messages: {
      fr: {
        metaTitle: 'Créer un Spray Wall'
      },
      en: {
        metaTitle: 'Create Spray Wall'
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
          title: this.$t('components.gymAdmin.sprayWalls'),
          to: `${this.gym?.app_paths?.admin}/spray-walls`,
          exact: true
        },
        {
          title: this.$t('actions.new'),
          to: `${this.gym?.app_paths?.admin}/spray-walls/new`,
          exact: true
        }
      ]
    }
  }
}
</script>
