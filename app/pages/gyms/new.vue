<template>
  <div>
    <page-header
      :title="$t('components.gym.addNew')"
      back-to="/indoor"
    />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-4">
            {{ $t('components.gym.addNew') }}
          </h2>
          <gym-form submit-methode="post" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import GymForm from '~/components/gyms/forms/GymForm'
import PageHeader from '~/components/layouts/PageHeader'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, GymForm },

  head () {
    return {
      title: this.$t('meta.gyms.new.title')
    }
  }
}
</script>
