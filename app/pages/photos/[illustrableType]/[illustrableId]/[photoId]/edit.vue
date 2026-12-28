<template>
  <div>
    <page-header :title="$t('meta.photos.illustrable.photo.edit.title')" />
    <v-container v-if="photo">
      <v-row class="justify-center">
        <v-col class="global-form-width">
          <photo-form
            :photo="photo"
            submit-methode="put"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { PhotoConcern, usePhotoConcern } from '~/concerns/PhotoConcern'
import PageHeader from '~/components/layouts/PageHeader'
import PhotoForm from '~/components/photos/forms/PhotoForm'

definePageMeta({ middleware: ['auth'] })

export default {
  components: { PageHeader, PhotoForm },
  mixins: [PhotoConcern],

  setup () {
    return usePhotoConcern()
  },

  head () {
    return {
      title: this.$t('meta.photos.illustrable.photo.edit.title')
    }
  }
}
</script>
