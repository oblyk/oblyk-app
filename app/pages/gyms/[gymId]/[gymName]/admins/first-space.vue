<template>
  <div>
    <page-header :title="$t('components.gym.firstSpaceTitle')" />
    <v-container
      v-if="gym"
      class="global-form-width"
    >
      <v-card>
        <v-card-text>
          <p class="mb-4" v-html="$t('components.gym.firstSpaceExplain1')" />
          <p>
            {{ $t('components.gym.firstSpaceExplain2') }}
          </p>
        </v-card-text>
        <v-card-actions>
          <v-btn
            variant="outlined"
            :to="`${gym.app_path}/spaces/new`"
          >
            {{ $t('actions.okIChose') }}
          </v-btn>
          <v-btn
            variant="outlined"
            class="ml-auto"
            :to="`${gym.app_paths.admin}/levels`"
          >
            {{ $t('components.gym.difficultySystem') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-container>
  </div>
</template>

<script>
import { GymConcern, useGymConcern } from '@/concerns/GymConcern'
import PageHeader from '~/components/layouts/PageHeader'
import { GymRolesHelpers } from '~/mixins/GymRolesHelpers'
import { AppEnv } from '~/services/app-env/AppEnv'

definePageMeta({ orphanRoute: true, middleware: ['auth', 'gym-admin'] })

export default {
  components: { PageHeader },
  mixins: [GymConcern, GymRolesHelpers],

  setup () {
    return useGymConcern()
  },

  head () {
    return {
      title: this.firstSpaceMetaTitle,
      meta: [
        { name: 'description', content: this.firstSpaceMetaDescription },
        { property: 'og:title', content: this.firstSpaceMetaTitle },
        { property: 'og:description', content: this.firstSpaceMetaDescription },
        { property: 'og:url', content: this.firstSpaceMetaUrl }
      ]
    }
  },

  computed: {
    firstSpaceMetaTitle () {
      return this.$t('meta.gyms.gym.admins.firstSpace.title', { name: this.gym?.name })
    },

    firstSpaceMetaDescription () {
      return this.$t('meta.gyms.gym.admins.firstSpace.description', { name: this.gym?.name })
    },

    firstSpaceMetaUrl () {
      return `${AppEnv.appUrl}${this.gym?.app_path}/admins/first-space`
    }
  }
}
</script>
