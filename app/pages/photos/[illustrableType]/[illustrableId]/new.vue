<template>
  <div>
    <v-container>
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <h2 class="mb-2">
            {{ $t('actions.addPicture') }}
          </h2>
          <v-alert
            color="blue"
            variant="tonal"
            class="mb-4"
          >
            <div v-html="$t('components.photo.addWarning')" />
          </v-alert>
          <photo-form submit-methode="post" />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import PhotoForm from '~/components/photos/forms/PhotoForm'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PhotoForm },

  head () {
    return {
      title: this.$t('meta.photos.illustrable.new.title')
    }
  }
}
</script>
