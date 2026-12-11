<template>
  <v-container>
    <v-row class="justify-center">
      <v-col class="global-form-width">
        <h2 class="mb-4">
          {{ $t('components.gymSpace.addNew') }}
        </h2>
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
</template>

<script>
import GymSpaceForm from '@/components/gymSpaces/forms/GymSpaceForm'

definePageMeta({ orphanRoute: true })

export default {
  components: { GymSpaceForm },

  head () {
    return {
      title: this.$t('meta.gyms.gym.spaces.new.title')
    }
  }
}
</script>
