<template>
  <div>
    <page-header
      :title="$t('components.area.new')"
      back-to="/outdoor"
    />
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <area-form
            submit-methode="post"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PageHeader from '~/components/layouts/PageHeader'
import AreaForm from '@/components/areas/forms/AreaForm'

definePageMeta({ orphanRoute: true, middleware: ['auth'] })

export default {
  components: { PageHeader, AreaForm },

  head () {
    return {
      title: this.$t('meta.areas.new.title')
    }
  }
}
</script>
