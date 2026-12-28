<template>
  <div>
    <page-header :title="$t('components.gymSpace.addNew')" />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <p class="text-title-small mb-3" v-html="$t('components.gymSpace.explain')" />
          <p class="text-title-small mb-8">
            {{ $t('common.seeDocumentation') }}
            <a
              href="https://oblyk.github.io/app-user-doc/docs/indoor/espace/concept"
              target="_blank"
            >
              {{ $t('common.documentation') }}
            </a>
          </p>
          <gym-space-form
            :gym-id="$route.params.gymId"
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import GymSpaceForm from '@/components/gymSpaces/forms/GymSpaceForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { PageHeader, GymSpaceForm },

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.new.title')
    }
  }
}
</script>
